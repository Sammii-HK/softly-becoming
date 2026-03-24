// Formerly Succulent Social — now routes to Spellcast REST API.
// TODO: Replace SPELLCAST_ACCOUNT_SET_ID with a dedicated @softlybecoming account set
//       once the social accounts are created. Currently using the sammii spellbound
//       account set as a placeholder.

interface SpellcastPostRequest {
  content: string;
  accountSetId: string;
  scheduledFor?: string;
  status: "draft" | "scheduled" | "published";
}

interface SpellcastPostResponse {
  id?: string;
  status?: string;
  error?: string;
}

// Keep the same response shape as the old Succulent integration
// so no call sites need to change.
export interface SucculentPostResponse {
  success: boolean;
  postId?: string;
  message?: string;
  error?: string;
}

export async function postToSucculent({
  content,
  imageUrl,
  scheduledDate,
  title,
}: {
  content: string;
  imageUrl: string;
  scheduledDate?: string;
  title?: string;
}): Promise<SucculentPostResponse> {
  const apiUrl = (process.env.SPELLCAST_API_URL || "https://spellcast.sammii.dev").replace(/\/$/, "");
  const apiKey = process.env.SPELLCAST_API_KEY;

  // Placeholder account set — update to @softlybecoming set once accounts are created
  const accountSetId = process.env.SPELLCAST_ACCOUNT_SET_ID || "";

  if (!apiKey) {
    console.error("SPELLCAST_API_KEY is not set");
    return { success: false, error: "SPELLCAST_API_KEY not configured" };
  }

  if (!accountSetId) {
    console.error("SPELLCAST_ACCOUNT_SET_ID is not set — cannot post to Spellcast");
    return { success: false, error: "SPELLCAST_ACCOUNT_SET_ID not configured" };
  }

  // Content includes the caption; imageUrl is noted in the log but Spellcast
  // handles media separately (upload endpoint). For now we embed the image URL
  // into the content as a reference so it is visible in the draft.
  const fullContent = title
    ? `${content}\n\n[image: ${imageUrl}]`
    : `${content}\n\n[image: ${imageUrl}]`;

  const payload: SpellcastPostRequest = {
    content: fullContent,
    accountSetId,
    // Always create as draft — nothing auto-publishes without approval
    status: "draft",
    ...(scheduledDate && { scheduledFor: scheduledDate }),
  };

  try {
    console.log("Posting to Spellcast (draft):", {
      content: content.substring(0, 60) + "...",
      accountSetId,
      scheduledDate: scheduledDate || "none",
    });

    const response = await fetch(`${apiUrl}/api/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => ({}))) as SpellcastPostResponse;

    if (!response.ok) {
      console.error("Spellcast API error:", data);
      return {
        success: false,
        error: data.error || `HTTP ${response.status}`,
      };
    }

    console.log("Spellcast draft created:", data.id);

    return {
      success: true,
      postId: data.id,
      message: "Draft created in Spellcast",
    };
  } catch (error) {
    console.error("Error posting to Spellcast:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
