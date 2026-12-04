import { LOGO_THEMES, starsParts } from '@/lib/brand/mark';

/** The sparkles moon mark, drawn inline so it stays sharp at any size. */
export default function Logo({ size = 36, theme = 'cream' as keyof typeof LOGO_THEMES }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label="Softly Becoming">
      {starsParts(LOGO_THEMES[theme]).map((p, i) => (
        <path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.strokeWidth} strokeLinejoin="round" opacity={p.opacity} />
      ))}
    </svg>
  );
}
