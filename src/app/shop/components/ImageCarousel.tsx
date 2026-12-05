'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** Product image carousel: arrows, thumbnails, keyboard arrows and swipe. */
export default function ImageCarousel({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  const start = useRef<number | null>(null);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  if (!n) return null;
  return (
    <div>
      <div
        className="relative overflow-hidden rounded-2xl border border-[#8f6fd1]/15 bg-white shadow-sm"
        onTouchStart={(e) => { start.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (start.current !== null) { const dx = e.changedTouches[0].clientX - start.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); start.current = null; } }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i]} alt={`${alt}, image ${i + 1} of ${n}`} className="aspect-[4/3] w-full object-cover" />
        {n > 1 && (
          <>
            <button aria-label="Previous image" onClick={() => go(-1)} className="absolute left-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-white/90 text-xl text-[#3d2f5c] shadow hover:bg-white">&lsaquo;</button>
            <button aria-label="Next image" onClick={() => go(1)} className="absolute right-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-white/90 text-xl text-[#3d2f5c] shadow hover:bg-white">&rsaquo;</button>
            <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{i + 1} / {n}</div>
          </>
        )}
      </div>
      {n > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2" aria-label="Choose an image">
          {images.map((src, k) => (
            <li key={src}>
              <button onClick={() => setI(k)} aria-label={`Show image ${k + 1}`} aria-current={k === i} className={`block w-full overflow-hidden rounded-lg border-2 ${k === i ? 'border-[#6b4fb0]' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
