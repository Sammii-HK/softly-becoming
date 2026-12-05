import Stripe from "stripe";
import { shapeProducts, type ProductPack, type StripeLikePrice, type StripeLikeProduct } from "./shape";

/** All live products, straight from Stripe. Callers cache the page (revalidate) so this is not run per visitor. */
export async function getProducts(): Promise<ProductPack[]> {
  if (!process.env.STRIPE_SECRET_KEY) return [];
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2023-10-16" });
  const [products, prices] = await Promise.all([
    stripe.products.list({ active: true, limit: 100 }),
    stripe.prices.list({ active: true, limit: 300 }),
  ]);
  return shapeProducts(products.data as unknown as StripeLikeProduct[], prices.data as unknown as StripeLikePrice[]).products;
}

export async function getProduct(packId: string): Promise<ProductPack | null> {
  return (await getProducts()).find((p) => p.packId === packId) ?? null;
}
