'use client';

import { useSaved, type SavedBike } from '@/lib/saved';
import { trackBikeSaved } from '@/lib/analytics';
import { Icon } from '@/components/Icon';
import { haptic } from '@/lib/haptics';

/** "Save" toggle for a bike. Saved bikes show in the left rail and on /saved. */
export default function SaveButton({ bike, source, className = '' }: { bike: SavedBike; source: string; className?: string }) {
  const { ready, isSaved, toggle } = useSaved();
  const saved = ready && isSaved(bike.slug);

  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={(e) => {
        haptic('tap', e);
        const nowSaved = toggle({ ...bike, savedAt: new Date().toISOString() });
        trackBikeSaved({ slug: bike.slug, brand: bike.brand, saved: nowSaved, source });
      }}
      className={`press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] px-5 text-[15px] font-semibold ${
        saved ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] text-[var(--foreground)] hover:bg-[var(--surface)]'
      } ${className}`}
    >
      <span className="icon-swap" data-on={saved || undefined}>
        <Icon name="bookmark" size={18} className="swap-off" />
        <Icon name="bookmark" size={18} className="swap-on" fill="var(--signal)" />
      </span>
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}
