'use client';

/**
 * Tickerband: "wat we controleren" trekt voorbij als landschap (DESIGN.md, Motion).
 * Lineair en eindeloos, maar pauzeert buiten beeld en onder de cursor, en staat stil
 * bij reduced motion (globals.css). De tweede kopie is aria-hidden.
 */
import { useEffect, useRef } from 'react';

export default function Ticker({ items, label }: { items: string[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) delete el.dataset.paused;
      else el.dataset.paused = '';
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-label={label} className="ticker overflow-hidden rounded-full bg-[var(--asphalt)] py-4 text-[var(--on-asphalt)]">
      <div className="ticker-track font-display text-[22px]">
        {[...items, ...items].map((c, i) => (
          <span key={i} aria-hidden={i >= items.length ? true : undefined} className="flex items-center gap-11">
            {c}
            <span aria-hidden="true" className="text-[var(--on-asphalt-muted)]">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
