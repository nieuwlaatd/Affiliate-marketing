'use client';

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

  return (
    <button
      type="button"
      aria-pressed={inCompare}
      disabled={full}
      title={full ? 'You can compare up to 3 bikes' : undefined}
      onClick={(e) => {
        haptic('tap', e);
        if (inCompare) return removeFromShortlist(bike.slug);
        addToShortlist(bike);
        trackBikeAddedToComparison({ brand: bike.brand, model: bike.model, slug: bike.slug });
      }}
      className={`press inline-flex items-center gap-2 rounded-full border-2 border-[var(--asphalt)] font-semibold disabled:opacity-40 ${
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
