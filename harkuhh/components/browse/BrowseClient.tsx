'use client';

import Link from 'next/link';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'next/navigation';
import type { EBike } from '@/lib/types';
import type { BuyInfo } from '@/lib/buy';
import type { StateRule } from '@/lib/ride';
import { answeredCount, budgetOf, formatHeight } from '@/lib/ride';
import { useRide } from '@/lib/ride-context';
import { activeFilterCount, applyBrowse, parseBrowse } from '@/lib/browse';
import BrowseFilters from './BrowseFilters';
import BrowseCard from './BrowseCard';
import RollingNumber from '@/components/RollingNumber';
import { Icon } from '@/components/Icon';

const PAGE = 24;
const noop = () => () => {};
const getRailSlot = () => document.getElementById('rail-slot');
const noSlot = () => null;

export default function BrowseClient({
  bikes,
  states,
  brands,
  buyMap,
}: {
  bikes: EBike[];
  states: StateRule[];
  brands: string[];
  buyMap: Record<string, BuyInfo>;
}) {
  const sp = useSearchParams();
  const f = useMemo(() => parseBrowse(new URLSearchParams(sp.toString())), [sp]);
  const { ride, ready } = useRide();
  const items = useMemo(() => applyBrowse(bikes, f, ready ? ride : {}, states, buyMap), [bikes, f, ride, ready, states, buyMap]);
  const [limit, setLimit] = useState(PAGE);
  const [showFilters, setShowFilters] = useState(false);
  // The left rail renders an empty slot; the filters are portalled into it on desktop.
  const railSlot = useSyncExternalStore(noop, getRailSlot, noSlot);

  const usingRide = f.useRide && ready && answeredCount(ride) > 0;
  const rideBits = [
    budgetOf(ride.budget)?.label,
    ride.heightIn && ride.weightLb ? `${formatHeight(ride.heightIn)} · ${ride.weightLb} lb` : undefined,
    ride.state,
  ].filter(Boolean);
  const n = activeFilterCount(f);

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-8 sm:px-8">
      {railSlot && createPortal(<BrowseFilters brands={brands} variant="rail" />, railSlot)}

      <div className="flex flex-col gap-2.5">
        <h1 className="font-display text-[clamp(48px,6vw,80px)]">Browse bikes</h1>
        <p className="max-w-[680px] text-[17px] leading-relaxed" aria-live="polite">
          <RollingNumber value={items.length} /> of {bikes.filter((b) => b.available !== false).length} bikes
          {usingRide ? <> match your ride ({rideBits.join(' · ')}).</> : '.'} Every card shows the same checks as the Fit Check.
          {!usingRide && ready && answeredCount(ride) === 0 && (
            <> <Link href="/fit-check" className="link-signal font-semibold">Add your size and budget</Link> to see only bikes that fit you.</>
          )}
        </p>
      </div>

      <div className="lg:hidden">
        <button
          type="button"
          aria-expanded={showFilters}
          onClick={() => setShowFilters((s) => !s)}
          aria-controls="browse-filters"
          className="press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-5 font-semibold"
        >
          <Icon name="filter" size={18} />
          Filters{n > 0 ? ` (${n})` : ''}
        </button>
        <div id="browse-filters" className="expander" data-open={showFilters || undefined} inert={!showFilters}>
          <div>
            <div className="pt-3">
              <BrowseFilters brands={brands} variant="inline" />
            </div>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-[16px] bg-[var(--card-bg)] p-6 text-base">
          No bikes match these filters. Clear a filter{usingRide ? ', or switch off "Match my ride"' : ''} to see more.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.slice(0, limit).map((item) => (
            <BrowseCard key={item.bike.slug} item={item} />
          ))}
        </div>
      )}

      {items.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + PAGE)}
          className="press inline-flex min-h-12 items-center self-center rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-6 font-semibold"
        >
          Show more ({items.length - limit} left)
        </button>
      )}
    </div>
  );
}
