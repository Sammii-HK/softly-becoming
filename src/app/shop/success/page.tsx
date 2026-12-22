import type { Metadata } from 'next';
import Link from 'next/link';
import Stripe from 'stripe';
import { downloadPath, paidOrder, type PaidOrder } from '@/lib/fulfilment/order';
import { sendOrderEmail } from '@/lib/fulfilment/sendEmail';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Your download', robots: { index: false, follow: false } };

async function readOrder(sessionId?: string): Promise<{ order: PaidOrder | null; emailed: boolean }> {
  if (!sessionId?.startsWith('cs_') || !process.env.STRIPE_SECRET_KEY) return { order: null, emailed: false };
  try {
    const session = await new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' }).checkout.sessions.retrieve(sessionId);
    const order = paidOrder(session as never);
    if (!order) return { order: null, emailed: false };
    // The webhook normally sends the email. This covers a webhook that never arrives; Resend sends one email per order within a day.
    let emailed = true;
    if (Date.now() / 1000 - session.created < 20 * 3600) {
      emailed = await sendOrderEmail(order).then(() => true, (e) => { console.error('Order email failed:', e); return false; });
    }
    return { order, emailed };
  } catch (e) {
    console.error('Could not read the order:', e);
    return { order: null, emailed: false };
  }
}

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { order, emailed } = await readOrder((await searchParams).session_id);
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-center text-[#3A3A3A]">
      {order ? (
        <>
          <h1 className="mb-4 text-4xl font-serif">Thank you</h1>
          <p className="mb-8 text-lg">{order.productName} is ready.</p>
          <a href={downloadPath(order)} className="inline-block rounded-lg bg-gray-900 px-8 py-4 font-medium text-white hover:bg-gray-800">
            Download your files
          </a>
          <p className="mt-8">
            {emailed && order.email
              ? `We have also emailed the link to ${order.email}, so you can download it again later.`
              : 'Please download it now and keep this page: we could not send the email copy.'}
          </p>
          <p className="mt-2 text-sm opacity-70">You get a zip file. On a phone, tap it in your Files app to open it.</p>
        </>
      ) : (
        <>
          <h1 className="mb-4 text-3xl font-serif">We could not find that order</h1>
          <p>If you have paid, write to us with your receipt and we will send your files.</p>
        </>
      )}
      <p className="mt-10 text-sm">
        Need help? <a href="mailto:hello@softlybecoming.uk" className="underline">hello@softlybecoming.uk</a>
      </p>
      <Link href="/shop" className="mt-4 inline-block text-sm underline">Back to the shop</Link>
    </main>
  );
}
