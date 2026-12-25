import SiteChrome from './components/SiteChrome';
import TrafficCount from './components/TrafficCount';
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Softly Becoming: Reflection for anyone in the middle of becoming",
    template: "%s | Softly Becoming"
  },
  description: "Prompts, affirmations, journals and daily reflections for anyone in the middle of becoming.",
  keywords: ["journalling prompts", "affirmations", "printable journal", "reflection", "gentle beginnings", "moon phase journal", "daily reflection", "self reflection prompts", "starting again", "digital downloads"],
  authors: [{ name: "Softly Becoming" }],
  creator: "Softly Becoming",
  publisher: "Softly Becoming",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://softlybecoming.uk'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Softly Becoming: Reflection for anyone in the middle of becoming",
    description: "Prompts, affirmations, journals and daily reflections for anyone in the middle of becoming.",
    url: 'https://softlybecoming.uk',
    siteName: 'Softly Becoming',
    images: [
      {
        url: '/api/og?text=Softly%20Becoming%0AReflection%20for%20anyone%20in%20the%20middle%20of%20becoming&branding=true',
        width: 1200,
        height: 630,
        alt: 'Softly Becoming - Reflection for anyone in the middle of becoming',
      },
    ],
    locale: 'en_GB',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Softly Becoming: Reflection for anyone in the middle of becoming",
    description: "Prompts, affirmations, journals and daily reflections for anyone in the middle of becoming.",
    images: ['/api/og?text=Softly%20Becoming%0AReflection%20for%20anyone%20in%20the%20middle%20of%20becoming&branding=true'],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    'fediverse:creator': '@softly.becoming.studio@threads.net',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}><SiteChrome>{children}</SiteChrome><TrafficCount /></body>
    </html>
  );
}