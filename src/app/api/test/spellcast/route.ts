import { NextRequest, NextResponse } from "next/server";
import { postToSpellcast } from "@/lib/scheduler/spellcast";

// Helper to log with timestamps, shared by GET/POST below.
function makeLogger(logs: string[]) {
  return (message: string, data?: any) => {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message}`;
    logs.push(logEntry);
    if (data) {
      logs.push(`[${timestamp}] Data: ${JSON.stringify(data, null, 2)}`);
    }
    console.log(logEntry, data || "");
  };
}

/**
 * GET — safe connection check only. Verifies env vars, the OG image route,
 * and that the configured Spellcast account set actually exists and is
 * reachable. Does NOT create a post or upload media, so it is safe to hit
 * repeatedly (including from production) without touching real accounts.
 */
export async function GET() {
  const logs: string[] = [];
  const log = makeLogger(logs);
  const startTime = Date.now();

  try {
    log("🧪 Starting Spellcast connection test (dry run — no post created)");

    const requiredEnvs = {
      SPELLCAST_API_URL: process.env.SPELLCAST_API_URL,
      SPELLCAST_API_KEY: process.env.SPELLCAST_API_KEY ? "***SET***" : undefined,
      SPELLCAST_ACCOUNT_SET_ID: process.env.SPELLCAST_ACCOUNT_SET_ID,
      NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
    };
    log("Environment variables status", requiredEnvs);

    const missingEnvs = Object.entries(requiredEnvs)
      .filter(([key, value]) => !value && key !== "SPELLCAST_API_URL") // URL has a default fallback
      .map(([key]) => key);

    if (missingEnvs.length > 0) {
      log("❌ Missing required environment variables", missingEnvs);
      return NextResponse.json(
        { success: false, error: "Missing environment variables", missingEnvs, logs, duration: Date.now() - startTime },
        { status: 400 }
      );
    }

    // Test OG image generation
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const testImageUrl = `${baseUrl}/api/og?text=${encodeURIComponent("Spellcast Test\n\nConnection check")}`;
    log("🖼️ Testing OG image generation", { testImageUrl });
    try {
      const imageResponse = await fetch(testImageUrl);
      if (!imageResponse.ok) throw new Error(`Image generation failed: ${imageResponse.status}`);
      log("✅ OG image generation successful", {
        status: imageResponse.status,
        contentType: imageResponse.headers.get("content-type"),
      });
    } catch (imageError) {
      log("❌ OG image generation failed", imageError);
      return NextResponse.json(
        {
          success: false,
          error: "OG image generation failed",
          imageError: imageError instanceof Error ? imageError.message : String(imageError),
          logs,
          duration: Date.now() - startTime,
        },
        { status: 500 }
      );
    }

    // Verify the account set exists and is reachable (read-only call)
    const apiUrl = (process.env.SPELLCAST_API_URL || "https://spellcast.sammii.dev").replace(/\/$/, "");
    const accountSetId = process.env.SPELLCAST_ACCOUNT_SET_ID;
    log("🔮 Verifying Spellcast account set", { accountSetId });

    const setResponse = await fetch(`${apiUrl}/api/account-sets/${accountSetId}`, {
      headers: { Authorization: `Bearer ${process.env.SPELLCAST_API_KEY}` },
    });

    if (!setResponse.ok) {
      const text = await setResponse.text().catch(() => "");
      log("❌ Account set lookup failed", { status: setResponse.status, body: text.slice(0, 300) });
      return NextResponse.json(
        {
          success: false,
          error: `Account set lookup failed (${setResponse.status})`,
          logs,
          duration: Date.now() - startTime,
        },
        { status: 502 }
      );
    }

    const setData = await setResponse.json();
    const socialAccounts = (setData?.socialAccounts ?? []) as Array<{ platform: string; displayName: string }>;
    log("✅ Account set found", {
      name: setData?.name,
      linkedPlatforms: socialAccounts.map((a) => `${a.platform}:${a.displayName}`),
    });

    const warnings: string[] = [];
    if (socialAccounts.length === 0) {
      warnings.push(
        "Account set has NO linked social accounts yet. Link X/Instagram/Pinterest/Bluesky via the Spellcast UI before this can post live."
      );
      log("⚠️ No linked social accounts", { accountSetName: setData?.name });
    }

    log(`🎉 Dry-run connection test completed in ${Date.now() - startTime}ms`);

    return NextResponse.json({
      success: true,
      message: "Spellcast connection check successful (no post was created)",
      accountSet: { id: setData?.id, name: setData?.name, linkedAccounts: socialAccounts.length },
      warnings,
      testData: { testImageUrl, baseUrl },
      logs,
      duration: Date.now() - startTime,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    log("💥 Unexpected error occurred", { error: errorMessage });
    return NextResponse.json(
      { success: false, error: "Unexpected error", errorMessage, logs, duration: Date.now() - startTime },
      { status: 500 }
    );
  }
}

/**
 * POST — creates a REAL draft/scheduled post via postToSpellcast. This uploads
 * media and hits POST /api/posts (or /api/posts/auto-schedule), i.e. it is a
 * live write against whatever account set SPELLCAST_ACCOUNT_SET_ID points to.
 * Only call this deliberately once real social accounts are linked to the
 * Softly Becoming account set — never as part of an automated health check.
 */
export async function POST(req: NextRequest) {
  const logs: string[] = [];
  const log = makeLogger(logs);
  const startTime = Date.now();

  try {
    const body = await req.json().catch(() => ({}));
    const { content, imageText, scheduledDate, confirm } = body;

    if (confirm !== "yes-post-live") {
      log("❌ Refusing to post — missing confirmation flag");
      return NextResponse.json(
        {
          success: false,
          error: 'This creates a real Spellcast post. Pass { "confirm": "yes-post-live" } to proceed.',
          logs,
          duration: Date.now() - startTime,
        },
        { status: 400 }
      );
    }

    log("🧪 Starting LIVE Spellcast test post", { scheduledDate: scheduledDate || "auto-schedule" });

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const testImageUrl = `${baseUrl}/api/og?text=${encodeURIComponent(imageText || "Spellcast Test Post")}`;

    const result = await postToSpellcast({
      content: content || `Test post from soft-rebuild at ${new Date().toISOString()}`,
      imageUrl: testImageUrl,
      scheduledDate,
    });

    log("📡 Spellcast API response received", result);

    return NextResponse.json({
      success: result.success,
      message: result.success ? "Live test post created!" : "Live test post failed",
      spellcastResponse: result,
      logs,
      duration: Date.now() - startTime,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    log("💥 Error in live test", errorMessage);
    return NextResponse.json(
      { success: false, error: errorMessage, logs, duration: Date.now() - startTime },
      { status: 500 }
    );
  }
}
