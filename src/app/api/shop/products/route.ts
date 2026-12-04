import { NextResponse } from "next/server";
import Stripe from "stripe";
import { shapeProducts, type StripeLikePrice, type StripeLikeProduct } from "@/lib/store/shape";

// Cached for five minutes: the home page and the shop both read this, and every read costs two Stripe list calls.
export const revalidate = 300;

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2023-10-16" });

export async function GET() {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({
        series: [],
        products: [],
        message: "Stripe not configured. Add STRIPE_SECRET_KEY environment variable."
      });
    }

    // Get all products from Stripe (SSOT)
    const stripeProducts = await stripe.products.list({
      active: true,
      limit: 100,
    });

    // Get all prices for these products
    const allPrices = await stripe.prices.list({
      active: true,
      limit: 300, // Enough for all license tiers
    });

    // One licence is sold: personal use. A product needs a personal price to appear.
    const { series: allSeries, products: allProducts } = shapeProducts(
      stripeProducts.data as unknown as StripeLikeProduct[],
      allPrices.data as unknown as StripeLikePrice[],
    );

    return NextResponse.json({
      series: allSeries,
      products: allProducts,
      totalProducts: allProducts.length,
      totalSeries: allSeries.length,
      lastUpdated: new Date().toISOString(),
      source: "stripe",
      message: allProducts.length === 0 ? "No products found in Stripe. Generate some packs to get started!" : undefined
    });

  } catch (error) {
    console.error("Error fetching products from Stripe:", error);
    
    return NextResponse.json({
      series: [],
      products: [],
      totalProducts: 0,
      totalSeries: 0,
      error: "Failed to fetch products from Stripe",
      message: "Make sure Stripe is configured and products exist with proper license tiers",
      lastUpdated: new Date().toISOString()
    }, { status: 500 });
  }
}