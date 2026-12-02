'use client';

import Link from 'next/link';
import { useShortlist } from '@/lib/shortlist-context';
import { trackBikeAddedToComparison } from '@/lib/analytics';
import { haptic } from '@/lib/haptics';
import { Icon } from '@/components/Icon';

/** "Compare" toggle: optimistic, plus swaps to a check in place (DESIGN.md 7). Max 3 bikes. */
export default function CompareButton({
  bike,
  className = 'min-h-12 px-5 text-[15px]',
}: {
  bike: { slug: string; brand: string; model: string; image?: string };
  className?: string;
}) {
  const { isInShortlist, addToShortlist, removeFromShortlist, shortlist } = useShortlist();
  const inCompare = isInShortlist(bike.slug);
  const full = !inCompare && shortlist.length >= 3;

  // Vol: geen grijze knop met alleen een tooltip (onzichtbaar op telefoons), maar zeggen
  // waarom en waar je kunt wisselen.
  if (full) {
    return (
      <Link
        href="/compare"
        className={`press inline-flex items-center gap-2 rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] font-semibold text-[var(--foreground)] hover:bg-[var(--surface)] ${className}`}
      >
        Compare is full (3)
        <Icon name="arrow-right" size={16} />
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={inCompare}
      onClick={(e) => {
        haptic('tap', e);
        if (inCompare) return removeFromShortlist(bike.slug);
        addToShortlist(bike);
        trackBikeAddedToComparison({ brand: bike.brand, model: bike.model, slug: bike.slug });
      }}
      className={`press inline-flex items-center gap-2 rounded-full border-2 border-[var(--asphalt)] font-semibold ${
        inCompare ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] text-[var(--foreground)] hover:bg-[var(--surface)]'
      } ${className}`}
    >
      <span className="icon-swap" data-on={inCompare || undefined}>
        <Icon name="plus" size={16} className="swap-off" />
        <Icon name="check" size={16} className="swap-on" />
      </span>
      {inCompare ? 'In compare' : 'Compare'}
    </button>
  );
}
