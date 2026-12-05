// Turns Stripe products and prices into what the shop shows. Pure, so it can be tested without Stripe.
export interface StripeLikeProduct { id: string; name: string; description: string | null; images: string[]; created: number; metadata: Record<string, string> }
export interface StripeLikePrice { id: string; product: string | { id: string }; unit_amount: number | null; metadata: Record<string, string> }

export type Tier = "personal";
export interface TierPrice { priceId: string; amount: number; formatted: string }
export interface ProductPack {
  packId: string; packName: string; series: string; version: string; generatedAt: string;
  totalImages: number; unit: string; description: string; previewImage: string; images: string[]; format: string; theme?: string;
  /** Personal use only: the shop sells one licence. */
  prices: { personal: TierPrice };
}
export interface SeriesData { seriesName: string; packs: ProductPack[]; lastUpdated: string }

const money = (p: StripeLikePrice): TierPrice => ({ priceId: p.id, amount: p.unit_amount || 0, formatted: `£${((p.unit_amount || 0) / 100).toFixed(2)}` });
const pid = (p: StripeLikePrice) => (typeof p.product === "string" ? p.product : p.product.id);

export function shapeProducts(products: StripeLikeProduct[], prices: StripeLikePrice[], now = new Date()): { series: SeriesData[]; products: ProductPack[] } {
  const all: ProductPack[] = [];
  const bySeries = new Map<string, ProductPack[]>();
  for (const product of products) {
    if (!product.metadata?.packId || !product.metadata?.totalImages) continue;
    const mine = prices.filter((p) => pid(p) === product.id);
    const tier = (t: Tier) => mine.find((p) => p.metadata?.licenseType === t);
    const personal = tier("personal");
    if (!personal) continue; // nothing to sell without a personal price
    const pack: ProductPack = {
      packId: product.metadata.packId, packName: product.name, series: product.metadata.series || "unknown",
      version: product.metadata.version || "1.0",
      generatedAt: product.metadata.generatedAt || new Date(product.created * 1000).toISOString(),
      totalImages: parseInt(product.metadata.totalImages, 10), unit: product.metadata.unit || "images",
      description: product.description || "",
      images: product.images,
      previewImage: product.images[0] || `/api/og?text=${encodeURIComponent(product.name)}&branding=true`,
      format: product.metadata.format || "both", theme: product.metadata.theme,
      prices: { personal: money(personal) },
    };
    all.push(pack);
    bySeries.set(pack.series, [...(bySeries.get(pack.series) ?? []), pack]);
  }
  const byDate = (a: ProductPack, b: ProductPack) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime();
  return {
    series: [...bySeries.entries()].map(([seriesName, packs]) => ({ seriesName, packs: packs.sort(byDate), lastUpdated: now.toISOString() })),
    products: all.sort(byDate),
  };
}
