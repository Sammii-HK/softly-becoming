import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prompts, Affirmations and Quote Collections: Digital Downloads",
  description: "Quote graphics, affirmations and journalling pages for gentle beginnings. Instant download. Personal use licence included.",
  keywords: ["quote graphics", "digital downloads", "inspirational quotes", "social media templates", "journalling prompts", "instant download"],
  openGraph: {
    title: "Softly Becoming - Beautiful Quote Collections",
    description: "Quote graphics, affirmations and journalling pages for gentle beginnings. Instant download. Personal use.",
    images: ['/api/og?text=Softly%20Becoming%0AGentle%20downloads%20for%20beginning%20again&branding=true'],
  },
  twitter: {
    title: "Beautiful Quote Collections - Softly Becoming",
    description: "Quote graphics, affirmations and journalling pages for gentle beginnings. Instant download. Personal use.",
    images: ['/api/og?text=Softly%20Becoming%0AGentle%20downloads%20for%20beginning%20again&branding=true'],
  },
};

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

