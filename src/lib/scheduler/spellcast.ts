// Softly Becoming's social scheduler client — talks to Spellcast (Sammii's
// current self-hosted social planner). Replaces the old Succulent Social
// integration (repo now dead) and the earlier Ayrshare integration before that.
//
// Contract verified against the live Spellcast API source:
//   - POST /api/media/upload         (FormData "file") -> { id, url }
//   - POST /api/posts                (JSON, accountSetId + scheduledFor required) -> created post
//   - POST /api/posts/auto-schedule  (JSON, accountSetId + posts[]) -> cadence-based scheduling
// Auth: `Authorization: Bearer <SPELLCAST_API_KEY>` (apps/api/src/lib/auth-guard.ts
// falls back to API-key auth when there's no session cookie).

export interface SpellcastPostResult {
  success: boolean;
  postId?: string;
  scheduledFor?: string;
  message?: string;
  error?: string;
}

interface UploadedMedia {
  id: string;
  url: string;
}

function getConfig() {
  const apiUrl = (process.env.SPELLCAST_API_URL || "https://spellcast.sammii.dev").replace(/\/$/, "");
  const apiKey = process.env.SPELLCAST_API_KEY;
  const accountSetId = process.env.SPELLCAST_ACCOUNT_SET_ID || "";
  return { apiUrl, apiKey, accountSetId };
}

/**
 * Download the OG image and upload it to Spellcast's media store, returning
 * the Spellcast-hosted id/url. Uploading up front (rather than just passing
 * the softlybecoming.uk OG-image URL through as `mediaUrls`) avoids depending
 * on Postiz being able to reach our OG route at publish time.
 */
async function uploadImageToSpellcast(imageUrl: string, apiUrl: string, apiKey: string): Promise<UploadedMedia> {
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error(`Failed to fetch OG image (${imageResponse.status}) from ${imageUrl}`);
  }
  const arrayBuffer = await imageResponse.arrayBuffer();
  const contentType = imageResponse.headers.get("content-type") || "image/png";
  const ext = contentType.includes("jpeg") ? "jpg" : contentType.includes("webp") ? "webp" : "png";

  const formData = new FormData();
  formData.append("file", new Blob([arrayBuffer], { type: contentType }), `softly-becoming-quote.${ext}`);

  const response = await fetch(`${apiUrl}/api/media/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Spellcast media upload failed (${response.status}): ${text.slice(0, 200)}`);
  }

  const data = (await response.json()) as { id?: string; url?: string };
  if (!data.url) {
    throw new Error("Spellcast media upload returned no url");
  }
  return { id: data.id ?? "", url: data.url };
}

/**
 * Create (or schedule) a single post on Softly Becoming's Spellcast account set.
 * - If `scheduledDate` is provided, creates a post at that exact time via POST /api/posts.
 * - If omitted, uses Spellcast's cadence engine (POST /api/posts/auto-schedule) to pick
 *   the next available slot across the account set's linked platforms.
 */
export async function postToSpellcast({
  content,
  imageUrl,
  scheduledDate,
}: {
  content: string;
  imageUrl: string;
  scheduledDate?: string;
  title?: string; // kept for call-site compatibility; Spellcast posts have no separate title field
}): Promise<SpellcastPostResult> {
  const { apiUrl, apiKey, accountSetId } = getConfig();

  if (!apiKey) {
    console.error("SPELLCAST_API_KEY is not set");
    return { success: false, error: "SPELLCAST_API_KEY not configured" };
  }
  if (!accountSetId) {
    console.error("SPELLCAST_ACCOUNT_SET_ID is not set — cannot post to Spellcast");
    return { success: false, error: "SPELLCAST_ACCOUNT_SET_ID not configured" };
  }

  try {
    const media = await uploadImageToSpellcast(imageUrl, apiUrl, apiKey);

    if (scheduledDate) {
      const payload = {
        content,
        mediaUrls: [media.url],
        ...(media.id && { mediaIds: [media.id] }),
        accountSetId,
        scheduledFor: scheduledDate,
        postType: "post" as const,
        source: "softly-becoming",
      };

      console.log("Creating Spellcast post:", {
        content: content.substring(0, 60) + "...",
        accountSetId,
        scheduledDate,
      });

      const response = await fetch(`${apiUrl}/api/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        console.error("Spellcast API error:", data);
        return { success: false, error: data?.error ? JSON.stringify(data.error) : `HTTP ${response.status}` };
      }

      return {
        success: true,
        postId: data.id,
        scheduledFor: data.scheduledFor,
        message: "Post scheduled in Spellcast",
      };
    }

    // No explicit time — let Spellcast's cadence engine pick the next open slot.
    const autoPayload = {
      accountSetId,
      posts: [
        {
          content,
          mediaUrls: [media.url],
          postType: "post" as const,
        },
      ],
      source: "softly-becoming",
    };

    console.log("Auto-scheduling Spellcast post:", {
      content: content.substring(0, 60) + "...",
      accountSetId,
    });

    const response = await fetch(`${apiUrl}/api/posts/auto-schedule`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(autoPayload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("Spellcast auto-schedule API error:", data);
      return { success: false, error: data?.error ? JSON.stringify(data.error) : `HTTP ${response.status}` };
    }

    const scheduled = data?.scheduled?.[0];
    if (!scheduled) {
      const err = data?.errors?.[0]?.error ?? "No slot available";
      console.error("Spellcast auto-schedule returned no slot:", err);
      return { success: false, error: `Auto-schedule returned no slot: ${err}` };
    }

    return {
      success: true,
      postId: scheduled.postId,
      scheduledFor: scheduled.scheduledFor,
      message: "Post auto-scheduled in Spellcast",
    };
  } catch (error) {
    console.error("Error posting to Spellcast:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
