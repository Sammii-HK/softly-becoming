import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join the Daily Newsletter - Free Gentle Reflections",
  description: "A calm start to the day. One gentle reflection in your inbox each morning. Free, and one click to unsubscribe.",
  keywords: ["daily newsletter", "gentle reflections", "morning inspiration", "free newsletter", "mindful living"],
  openGraph: {
    title: "Join Softly Becoming - Free Daily Newsletter",
    description: "Daily gentle reflections delivered to your inbox. Free.",
    images: ['/api/og?text=Join%20the%20Daily%20Newsletter%0AGentle%20reflections%20every%20morning&branding=true'],
  },
  twitter: {
    title: "Join Softly Becoming - Free Daily Newsletter",
    description: "Daily gentle reflections delivered to your inbox. Free.",
    images: ['/api/og?text=Join%20the%20Daily%20Newsletter%0AGentle%20reflections%20every%20morning&branding=true'],
  },
};

export default function InboxLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

