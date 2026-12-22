// What a paid Softly Becoming order is, and what the buyer gets. Pure, so it can be tested without Stripe.
// The Stripe account is shared with Studio Sammii, whose orders also carry a productId: only our own packs count here.
export interface SessionLike {
  id: string;
  created?: number;
  mode?: string | null;
  payment_status?: string | null;
  metadata?: Record<string, string> | null;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
  amount_total?: number | null;
  currency?: string | null;
}

export interface PaidOrder { sessionId: string; packId: string; productName: string; email: string | null; amount: string }

export const siteUrl = (raw = process.env.NEXT_PUBLIC_BASE_URL) => (raw || "https://www.softlybecoming.uk").trim().replace(/\/+$/, "");

/** The order behind a Checkout session, or null when it is unpaid, a subscription, or another shop's. */
export function paidOrder(s: SessionLike): PaidOrder | null {
  const packId = s.metadata?.productId ?? "";
  if (s.mode !== "payment" || !packId.startsWith("sb-")) return null;
  // no_payment_required is an order that a 100% discount made free: still an order.
  if (s.payment_status !== "paid" && s.payment_status !== "no_payment_required") return null;
  return {
    sessionId: s.id,
    packId,
    productName: (s.metadata?.productName || "Your download").replace(/ \(personal licence\)$/, ""),
    email: s.customer_details?.email || s.customer_email || null,
    amount: new Intl.NumberFormat("en-GB", { style: "currency", currency: (s.currency || "gbp").toUpperCase() }).format((s.amount_total || 0) / 100),
  };
}

export const downloadPath = (o: Pick<PaidOrder, "packId" | "sessionId">) =>
  `/api/download/blob/${encodeURIComponent(o.packId)}?session_id=${encodeURIComponent(o.sessionId)}`;

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function orderEmail(o: PaidOrder, base = siteUrl()) {
  const url = base + downloadPath(o);
  const name = escapeHtml(o.productName);
  return {
    subject: `Your download: ${o.productName}`,
    html: `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#3A3A3A;line-height:1.6">
<h1 style="font-size:26px;font-weight:400">Thank you</h1>
<p>${name} is ready. The link gives you a zip file with your download and the personal use licence.</p>
<p><a href="${escapeHtml(url)}" style="display:inline-block;background:#3A3A3A;color:#FAF9F7;padding:14px 28px;border-radius:8px;text-decoration:none">Download ${name}</a></p>
<p>Paid: ${o.amount}. Keep this email so you can download it again.</p>
<p>Anything wrong? Reply to this email, or write to hello@softlybecoming.uk.</p>
</div>`,
    text: `Thank you.\n\n${o.productName} is ready. The link gives you a zip file with your download and the personal use licence.\n\n${url}\n\nPaid: ${o.amount}. Keep this email so you can download it again.\n\nAnything wrong? Reply to this email, or write to hello@softlybecoming.uk.`,
  };
}
