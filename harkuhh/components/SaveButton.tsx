'use client';

import { useSaved, type SavedBike } from '@/lib/saved';
import { trackBikeSaved } from '@/lib/analytics';
import { Icon } from '@/components/Icon';
import { haptic } from '@/lib/haptics';
import { announceSave } from '@/components/SaveToast';

/**
 * "Save" toggle for a bike. Saved bikes show in the left rail, the phone header and on /saved.
 * Every save or unsave shows a toast (SaveToast): "Saved. View saved bikes (N)" or Undo.
 */
export default function SaveButton({ bike, source, className = '' }: { bike: SavedBike; source: string; className?: string }) {
  const { ready, items, isSaved, toggle } = useSaved();
  const saved = ready && isSaved(bike.slug);

  return (
    <button
      type="button"
      aria-pressed={saved}
      title={saved ? 'In your saved bikes. Click to remove.' : 'Save to your saved bikes'}
      onClick={(e) => {
        haptic('tap', e);
        const index = items.findIndex((i) => i.slug === bike.slug);
        const before = items[index];
        const nowSaved = toggle({ ...bike, savedAt: new Date().toISOString() });
        trackBikeSaved({ slug: bike.slug, brand: bike.brand, saved: nowSaved, source });
        // Undo zet de oude versie terug (met de prijs en datum van toen), op dezelfde plek.
        announceSave(nowSaved ? { kind: 'saved', bike } : { kind: 'removed', bike: before ?? bike, index: Math.max(index, 0) });
      }}
      className={`press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] px-5 text-[15px] font-semibold ${
        saved ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] text-[var(--foreground)] hover:bg-[var(--surface)]'
      } ${className}`}
    >
      <span className="icon-swap" data-on={saved || undefined}>
        <Icon name="bookmark" size={18} className="swap-off" />
        <Icon name="bookmark" size={18} className="swap-on" fill="currentColor" />
      </span>
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}
