import { BRAND_ICONS, type BrandIcon } from './brand-icons';

export const SOCIALS: { key: BrandIcon; label: string; href: string }[] = [
  { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/softly.becoming.studio/' },
  { key: 'threads', label: 'Threads', href: 'https://www.threads.com/@softly.becoming.studio' },
  { key: 'bluesky', label: 'Bluesky', href: 'https://bsky.app/profile/softlybecoming.bsky.social' },
  { key: 'pinterest', label: 'Pinterest', href: 'https://uk.pinterest.com/softlybecomingstudio/' },
];

export default function SocialLinks({ className = '', size = 20 }: { className?: string; size?: number }) {
  return (
    <ul className={`flex items-center gap-3 ${className}`} aria-label="Softly Becoming on social media">
      {SOCIALS.map((s) => (
        <li key={s.key}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.label}
            title={s.label}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#8f6fd1]/30 text-[#6b4fb0] transition hover:bg-[#8f6fd1] hover:text-white"
          >
            <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
              <path d={BRAND_ICONS[s.key]} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
