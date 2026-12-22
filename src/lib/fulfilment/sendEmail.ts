import { orderEmail, type PaidOrder } from "./order";

/**
 * Emails the download link. The webhook and the thank you page both call this for the same order: the idempotency key
 * makes Resend send it once. Throws when Resend refuses, so the webhook can answer 500 and Stripe tries again.
 */
export async function sendOrderEmail(order: PaidOrder, fetchImpl: typeof fetch = fetch) {
  if (!order.email) throw new Error("order has no email address");
  const res = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `order-${order.sessionId}`,
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: order.email, reply_to: "hello@softlybecoming.uk", ...orderEmail(order) }),
  });
  if (!res.ok) throw new Error(`Resend refused the order email: ${res.status}`);
}
