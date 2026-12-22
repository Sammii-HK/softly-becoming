import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { downloadPath, orderEmail, paidOrder, siteUrl } from "../src/lib/fulfilment/order";
import { sendOrderEmail } from "../src/lib/fulfilment/sendEmail";

// Exactly what our checkout puts on the session: there is no `license` key, which is what the old webhook waited for.
const session = (over = {}) => ({
  id: "cs_live_1", mode: "payment", payment_status: "paid", amount_total: 699, currency: "gbp",
  metadata: { productId: "sb-moon-journal-2027", productName: "Moon Phase Journal 2027 (personal licence)", tier: "personal", type: "digital_product" },
  customer_details: { email: "buyer@example.com" }, ...over,
});

test("a paid shop order is delivered", () => {
  const o = paidOrder(session())!;
  assert.equal(o.packId, "sb-moon-journal-2027");
  assert.equal(o.productName, "Moon Phase Journal 2027");
  assert.equal(o.amount, "£6.99");
  assert.equal(downloadPath(o), "/api/download/blob/sb-moon-journal-2027?session_id=cs_live_1");
});

test("unpaid, subscription and Studio Sammii orders are not ours to deliver", () => {
  assert.equal(paidOrder(session({ payment_status: "unpaid" })), null);
  assert.equal(paidOrder(session({ mode: "subscription" })), null);
  assert.equal(paidOrder(session({ metadata: { productId: "ss-digital-wallpaper-vol1" } })), null);
  assert.equal(paidOrder(session({ metadata: null })), null);
});

test("the email carries a working link even though the live base address ends in a slash", () => {
  const mail = orderEmail(paidOrder(session())!, siteUrl("https://softly-becoming.vercel.app/"));
  assert.match(mail.text, /https:\/\/softly-becoming\.vercel\.app\/api\/download\/blob\/sb-moon-journal-2027\?session_id=cs_live_1/);
  assert.doesNotMatch(mail.html + mail.text, /commercial|softrebuild/i);
});

test("one email per order, and a refusal is an error so Stripe tries again", async () => {
  const seen: RequestInit[] = [];
  const ok = (async (_u: string, init: RequestInit) => { seen.push(init); return new Response("{}", { status: 200 }); }) as unknown as typeof fetch;
  await sendOrderEmail(paidOrder(session())!, ok);
  assert.equal((seen[0].headers as Record<string, string>)["Idempotency-Key"], "order-cs_live_1");
  const refused = (async () => new Response("{}", { status: 403 })) as unknown as typeof fetch;
  await assert.rejects(sendOrderEmail(paidOrder(session())!, refused), /403/);
});

test("checkout takes the price from Stripe, not the browser; no address without a mailbox is shown", () => {
  const route = readFileSync("src/app/api/checkout/product-tier/route.ts", "utf8");
  assert.match(route, /const \{ productId \} = await req\.json\(\)/);
  assert.match(readFileSync("src/app/api/webhooks/stripe/route.ts", "utf8"), /if \(order\) await sendOrderEmail\(order\)/);
  for (const f of ["src/app/terms/page.tsx", "src/app/privacy/page.tsx", "src/app/shop/success/page.tsx"]) assert.doesNotMatch(readFileSync(f, "utf8"), /softrebuild/);
});
