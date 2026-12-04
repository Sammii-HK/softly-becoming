'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import SocialLinks from './SocialLinks';

const HIDE = ['/admin', '/bio', '/api', '/test', '/preview', '/login', '/auth'];
const NAV = [
  { href: '/shop', label: 'Shop' },
  { href: '/inbox', label: 'Free daily note' },
];

/** The header and footer around every public page. Hidden on admin, the link in bio page and sign in screens. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/';
  if (HIDE.some((h) => path === h || path.startsWith(`${h}/`))) return <>{children}</>;
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#8f6fd1]/15 bg-[#FAF9F7]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/" className="flex items-center gap-3" aria-label="Softly Becoming home">
            <Logo size={38} />
            <span className="font-serif text-xl text-[#3d2f5c]">Softly Becoming</span>
          </Link>
          <nav aria-label="Main" className="flex items-center gap-6 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`hover:text-[#6b4fb0] ${path.startsWith(n.href) ? 'text-[#6b4fb0] underline underline-offset-8' : 'text-[#3A3A3A]'}`}>
                {n.label}
              </Link>
            ))}
            <SocialLinks className="hidden md:flex" size={18} />
          </nav>
        </div>
      </header>
      {children}
      <footer className="border-t border-[#8f6fd1]/15 bg-[#efe8fb]">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <div className="flex items-center gap-3"><Logo size={40} /><span className="font-serif text-2xl text-[#3d2f5c]">Softly Becoming</span></div>
              <p className="mt-3 text-sm text-[#3A3A3A]/80">Prompts, affirmations and journals for gentle beginnings.</p>
              <SocialLinks className="mt-5" />
            </div>
            <div className="grid grid-cols-2 gap-10 text-sm">
              <div className="space-y-2">
                <div className="font-medium text-[#3d2f5c]">Explore</div>
                <Link className="block hover:underline" href="/shop">Shop</Link>
                <Link className="block hover:underline" href="/inbox">Free daily note</Link>
              </div>
              <div className="space-y-2">
                <div className="font-medium text-[#3d2f5c]">Help</div>
                <Link className="block hover:underline" href="/terms">Terms</Link>
                <Link className="block hover:underline" href="/privacy">Privacy</Link>
                <a className="block hover:underline" href="mailto:hello@softlybecoming.uk">Contact</a>
              </div>
            </div>
          </div>
          <p className="mt-10 text-xs text-[#3A3A3A]/60">© {new Date().getFullYear()} Softly Becoming. Everything here is for reflection and journalling, not medical or professional advice.</p>
        </div>
      </footer>
    </>
  );
}
