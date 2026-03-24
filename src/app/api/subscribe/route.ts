import { NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { prisma } from "@/lib/database/client";

// ---------------------------------------------------------------------------
// Rate limiting — in-memory Map keyed by IP
// Max 3 attempts per IP per hour
// ---------------------------------------------------------------------------

type RateLimitEntry = { count: number; resetAt: number };
const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now >= entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true; // allowed
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false; // blocked
  }

  entry.count += 1;
  return true; // allowed
}

// ---------------------------------------------------------------------------
// Cloudflare Turnstile verification (optional — only runs if secret is set)
// ---------------------------------------------------------------------------

async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Turnstile not configured — skip

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    }
  );

  if (!res.ok) return false;

  const data = (await res.json()) as { success: boolean };
  return data.success === true;
}

export async function POST(req: Request) {
  try {
    // Rate limiting — extract IP from request headers
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const form = await req.formData();

    // Honeypot check — bots fill hidden fields, humans don't
    const honeypot = form.get("website");
    if (honeypot) {
      // Silently succeed so the bot doesn't know it was blocked
      return NextResponse.json({ ok: true });
    }

    // Turnstile verification (if configured)
    const turnstileToken = (form.get("cf-turnstile-response") as string) || "";
    if (process.env.TURNSTILE_SECRET_KEY) {
      const valid = await verifyTurnstile(turnstileToken);
      if (!valid) {
        return NextResponse.json(
          { error: "Human verification failed. Please try again." },
          { status: 400 }
        );
      }
    }

    const schema = z.object({
      email: z.string().email(),
      name: z.string().optional(),
      source: z.string().optional(),
    });

    const parse = schema.safeParse({
      email: form.get("email"),
      name: form.get("name") || undefined,
      source: form.get("source") || "web",
    });

    if (!parse.success) {
      console.error("Validation failed:", parse.error);
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { email, name, source } = parse.data;

    // Database operations with error handling
    try {
      const existing = await prisma.subscriber.findUnique({ where: { email } });
      if (!existing) {
        await prisma.subscriber.create({ data: { email, name, source } });
        console.log("✅ New subscriber created:", email);
      } else if (existing.status !== "ACTIVE") {
        await prisma.subscriber.update({ where: { email }, data: { status: "ACTIVE" } });
        console.log("✅ Subscriber reactivated:", email);
      } else {
        console.log("✅ Subscriber already active:", email);
      }
    } catch (dbError) {
      console.error("Database error:", dbError);
      return NextResponse.json({ error: "Database unavailable" }, { status: 500 });
    }

    // Send welcome email with error handling
    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.EMAIL_FROM!,
          to: email,
          subject: "Welcome to Softly Becoming 🌸",
          html: `
            <div style="font-family: serif; max-width: 520px; margin: 2rem auto; color: #333;">
              <h2 style="font-weight: 400; margin: 0 0 16px; color: #666;">Welcome to Softly Becoming</h2>
              <p style="line-height: 1.6;">Thank you for joining our gentle community.</p>
              <p style="line-height: 1.6;">One thoughtful note each morning, delivered with care.</p>
              <p style="line-height: 1.6; margin-top: 24px;">— Softly Becoming</p>
            </div>
          `,
        });
        console.log("✅ Welcome email sent:", email);
      } catch (emailError) {
        console.error("Email error (non-blocking):", emailError);
        // Don't fail the subscription if email fails
      }
    }

    return NextResponse.json({ ok: true });
    
  } catch (error) {
    console.error("Subscribe endpoint error:", error);
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 });
  }
}
