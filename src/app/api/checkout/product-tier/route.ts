import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getProduct } from "@/lib/store/products";
import { siteUrl } from "@/lib/fulfilment/order";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2023-10-16" });

export async function POST(req: Request) {
  try {
    const { productId } = await req.json();
    // The price and name come from Stripe, never from the browser: otherwise anyone could pay for the cheapest pack and download the dearest.
    const pack = typeof productId === "string" ? await getProduct(productId) : null;
    if (!pack) {
      return NextResponse.json({ error: "Unknown product" }, { status: 404 });
    }
    const priceId = pack.prices.personal.priceId;
    const productName = `${pack.packName} (personal licence)`;
    const tier = "personal";

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${siteUrl()}/shop/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/shop?cancelled=1`,
      metadata: {
        productId,
        productName,
        tier,
        type: "digital_product"
      },
      customer_creation: "always",
      invoice_creation: {
        enabled: true,
        invoice_data: {
          description: productName,
          metadata: {
            productId,
            tier,
            type: "digital_product"
          }
        }
      }
    });

    return NextResponse.json({ url: session.url });

  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
