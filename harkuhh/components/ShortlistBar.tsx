'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useShortlist } from '@/lib/shortlist-context';
import { usePathname } from 'next/navigation';
import { Icon } from './Icon';
import RollingNumber from './RollingNumber';
import UndoToast from './UndoToast';
import { useState } from 'react';

export default function ShortlistBar() {
  const { shortlist, removeFromShortlist, clearShortlist, restoreShortlist } = useShortlist();
  const pathname = usePathname();
  // Wissen gebeurt meteen; Undo zet de lijst terug (geen confirm).
  const [undo, setUndo] = useState<{ id: number; list: typeof shortlist } | null>(null);

  const toast = undo && (
    <UndoToast
      key={undo.id}
      id={undo.id}
      message={undo.list.length === 1 ? 'Removed 1 bike from compare.' : `Cleared ${undo.list.length} bikes from compare.`}
      onUndo={() => restoreShortlist(undo.list)}
      onDone={() => setUndo(null)}
    />
  );

  if (shortlist.length === 0 || pathname === '/compare') {
    return toast || null;
  }

  return (
    <>

    {/* Buitenste laag centreert (translate); de binnenste laag animeert, zodat ze elkaar niet overschrijven. */}
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4">
      <div role="region" aria-label="Comparison shortlist" className="toast-in flex items-center justify-between gap-4 rounded-[18px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-4 shadow-[var(--lift-shadow)]">
        <div className="flex items-center gap-3 overflow-x-auto pt-2 pr-2 pb-1 scrollbar-hide">
          {shortlist.map((bike, i) => (
            // De eerste rijdt mee met de balk; latere toevoegingen komen zelf binnen.
            <div key={bike.slug} className={`${i > 0 ? 'arrive ' : ''}relative group shrink-0`}>
              <div className="w-12 h-12 rounded-lg bg-[var(--surface)] border border-[var(--border)] overflow-hidden relative">
                {bike.image ? (
                  <Image src={bike.image} alt={bike.model} fill className="object-contain p-1" sizes="48px" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[var(--muted)]"><Icon name="plus" size={16} /></div>
                )}
              </div>
              <button
                onClick={() => {
                  if (shortlist.length === 1) setUndo({ id: Date.now(), list: shortlist });
                  removeFromShortlist(bike.slug);
                }}
                aria-label={`Remove ${bike.brand} ${bike.model} from comparison`}
                className="press tap-target absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow-sm bg-[var(--asphalt)] text-[var(--on-asphalt)]"
              >
                <Icon name="close" size={11} strokeWidth={3} />
              </button>
            </div>
          ))}
          {shortlist.length < 3 && (
            <div className="w-12 h-12 rounded-lg border-2 border-dashed border-[var(--border)] flex items-center justify-center text-[var(--muted)] opacity-40">
              <Icon name="plus" size={18} />
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block text-right">
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => {
                  setUndo({ id: Date.now(), list: shortlist });
                  clearShortlist();
                }}
                className="tap-target text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)] hover:text-[var(--foreground)] hover:underline"
              >
                Clear
              </button>
              <p className="text-xs font-bold text-[var(--foreground)]">
                <RollingNumber value={shortlist.length} /> {shortlist.length === 1 ? 'bike' : 'bikes'}
              </p>
            </div>
            <p className="text-xs text-[var(--muted)]">Side by side, with your checks</p>
          </div>
          <Link
            href="/compare"
            className="cta-primary px-5 py-2.5 rounded-full text-sm font-bold shadow-lg"
            style={{ backgroundColor: 'var(--cta)', color: 'var(--cta-ink)' }}
          >
            {shortlist.length >= 2 ? 'Compare' : 'Compare (min. 2)'}
          </Link>
        </div>
      </div>
    </div>
    {toast}
    </>
  );
}
