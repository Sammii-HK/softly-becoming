#!/usr/bin/env tsx
// Checks that every pack in the shop can really be downloaded: runs the download route against the live files with a pretend paid order.
// Reads only; nothing is charged, emailed or written.
//   cd ../softly-becoming && vercel env run -e production -- npx tsx <this file>
import Stripe from "stripe";
import JSZip from "jszip";
import { STORE_PRODUCTS } from "../src/lib/store/catalogue";

async function main() {
  const sessions = Object.getPrototypeOf(new Stripe("sk_test_x", { apiVersion: "2023-10-16" }).checkout.sessions);
  let packId = "", status = "paid";
  sessions.retrieve = async (id: string) => ({ id, mode: "payment", payment_status: status, metadata: { productId: packId, tier: "personal" }, customer_details: { email: "buyer@example.com" } });
  const { GET } = await import("../src/app/api/download/blob/[packId]/route");
  const call = (p: string) => GET(new Request(`https://x.test/?session_id=cs_1`) as never, { params: Promise.resolve({ packId: p }) });
  let bad = 0;
  for (const p of STORE_PRODUCTS) {
    packId = p.packId; status = "paid";
    const res = await call(p.packId);
    const names = res.ok ? Object.keys((await JSZip.loadAsync(await res.arrayBuffer())).files) : [];
    status = "unpaid";
    const refused = (await call(p.packId)).status;
    if (!res.ok || names.length < 2 || refused !== 403) bad++;
    console.log(p.packId, res.status, `${names.length} files`, "unpaid:", refused);
  }
  process.exit(bad ? 1 : 0);
}
main();
