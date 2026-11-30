'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { activeFilterCount, parseBrowse, toQuery, type BrowseFilters as F } from '@/lib/browse';
import { useRide } from '@/lib/ride-context';
import { answeredCount } from '@/lib/ride';
import { BUY_CHANNELS, type BuyChannel } from '@/lib/buy';

const STATE_NAMES: Record<string, string> = { AK: 'Alaska', HI: 'Hawaii' };

/**
 * Browse filters. Rendered in the left rail on desktop (through a portal from
 * BrowseClient) and inline on phones; both read and write the same URL.
 */
export default function BrowseFilters({ brands, variant }: { brands: string[]; variant: 'rail' | 'inline' }) {
  const router = useRouter();
  const sp = useSearchParams();
  const f = parseBrowse(new URLSearchParams(sp.toString()));
  const { ride, ready } = useRide();
  const hasRide = ready && answeredCount(ride) > 0;
  // Alleen Alaska en Hawaii krijgen een eigen label: daar levert een groot deel niet.
  const homeState = f.useRide && ready && (ride.state === 'AK' || ride.state === 'HI') ? ride.state : undefined;

  const set = (patch: Partial<F>) => {
    const q = toQuery({ ...f, ...patch });
    router.replace(q ? `/bikes?${q}` : '/bikes', { scroll: false });
  };
  const toggleIn = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const dark = variant === 'rail';
  const label = dark ? 'text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--on-asphalt-muted)]' : 'text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]';
  const field = dark
    ? 'min-h-10 w-full rounded-[10px] border border-[var(--border-on-bordeaux)] bg-[var(--asphalt-raised)] px-2.5 text-sm text-[var(--on-asphalt)]'
    : 'min-h-11 w-full rounded-[10px] border-2 border-[var(--border)] bg-[var(--card-bg)] px-3 text-[15px] text-[var(--foreground)]';
  const chip = (on: boolean) =>
    dark
      ? `press min-h-9 rounded-full px-3 text-[13px] font-semibold ${on ? 'bg-[var(--on-asphalt)] text-[var(--asphalt)]' : 'bg-[var(--asphalt-raised)] text-[var(--on-asphalt)] hover:bg-[var(--asphalt-hover)]'}`
      : `press min-h-10 rounded-full border-2 border-[var(--asphalt)] px-3.5 text-sm font-semibold ${on ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)]'}`;
  const n = activeFilterCount(f);

  return (
    <section aria-label="Filter bikes" className={`flex flex-col gap-4 ${dark ? '' : 'rounded-[16px] bg-[var(--surface)] p-4'}`}>
      <div className="flex items-baseline justify-between px-1">
        <h2 className={`font-display text-[22px] ${dark ? 'text-[var(--on-asphalt)]' : ''}`}>Filters</h2>
        {n > 0 && (
          <button type="button" onClick={() => router.replace(f.useRide ? '/bikes' : '/bikes?ride=off', { scroll: false })} className={`min-h-9 text-xs underline ${dark ? 'text-[var(--on-asphalt-muted)]' : 'text-[var(--muted)]'}`}>
            Clear {n}
          </button>
        )}
      </div>

      {hasRide && (
        <label className={`flex items-center gap-2.5 px-1 text-sm font-semibold ${dark ? 'text-[var(--on-asphalt)]' : ''}`}>
          <input type="checkbox" className="harkuhh-checkbox" checked={f.useRide} onChange={(e) => set({ useRide: e.target.checked })} />
          Match my ride
        </label>
      )}

      <label className="flex flex-col gap-1.5 px-1">
        <span className={label}>Sort by</span>
        <select className={field} value={f.sort} onChange={(e) => set({ sort: e.target.value as F['sort'] })}>
          <option value="fit">Best fit</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="range">Longest real range</option>
          <option value="weight">Lightest</option>
        </select>
      </label>

      <label className="flex flex-col gap-1.5 px-1">
        <span className={label}>Max price</span>
        <select className={field} value={f.maxPrice ?? ''} onChange={(e) => set({ maxPrice: e.target.value ? Number(e.target.value) : undefined })}>
          <option value="">{f.useRide && hasRide ? 'From your budget' : 'Any'}</option>
          {[500, 750, 1000, 1250, 1500, 2000, 2500, 3500].map((p) => <option key={p} value={p}>Up to ${p.toLocaleString('en-US')}</option>)}
        </select>
      </label>

      <fieldset className="flex flex-col gap-1.5 px-1">
        <legend className={`${label} mb-1.5`}>Where to buy</legend>
        <div className="flex flex-wrap gap-1.5">
          {BUY_CHANNELS.map((c) => {
            const on = f.buy.includes(c.id);
            const text = c.id === 'home' && homeState && STATE_NAMES[homeState] ? `Ships to ${STATE_NAMES[homeState]}` : c.label;
            return (
              <button key={c.id} type="button" aria-pressed={on} className={chip(on)} onClick={() => set({ buy: toggleIn(f.buy, c.id) as BuyChannel[] })}>
                {text}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-1.5 px-1">
        <legend className={`${label} mb-1.5`}>Frame</legend>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" aria-pressed={!f.frame} className={chip(!f.frame)} onClick={() => set({ frame: undefined })}>Any</button>
          <button type="button" aria-pressed={f.frame === 'step-through'} className={chip(f.frame === 'step-through')} onClick={() => set({ frame: 'step-through' })}>Step-through</button>
          <button type="button" aria-pressed={f.frame === 'step-over'} className={chip(f.frame === 'step-over')} onClick={() => set({ frame: 'step-over' })}>Step-over</button>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-1.5 px-1">
        <legend className={`${label} mb-1.5`}>Class</legend>
        <div className="flex flex-wrap gap-1.5">
          {['class-1', 'class-2', 'class-3'].map((c) => (
            <button key={c} type="button" aria-pressed={f.classes.includes(c)} className={chip(f.classes.includes(c))} onClick={() => set({ classes: toggleIn(f.classes, c) })}>
              Class {c.slice(-1)}
            </button>
          ))}
          <button type="button" aria-pressed={f.throttle} className={chip(f.throttle)} onClick={() => set({ throttle: !f.throttle })}>Throttle</button>
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-2 px-1">
        <label className="flex flex-col gap-1.5">
          <span className={label}>Motor</span>
          <select className={field} value={f.motor ?? ''} onChange={(e) => set({ motor: (e.target.value || undefined) as F['motor'] })}>
            <option value="">Any</option>
            <option value="hub">Hub</option>
            <option value="mid-drive">Mid-drive</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Real range</span>
          <select className={field} value={f.minRange ?? ''} onChange={(e) => set({ minRange: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">Any</option>
            {[20, 30, 40, 50, 60].map((r) => <option key={r} value={r}>{r}+ mi</option>)}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5 px-1">
        <span className={label}>Bike weight</span>
        <select className={field} value={f.maxBikeWeight ?? ''} onChange={(e) => set({ maxBikeWeight: e.target.value ? Number(e.target.value) : undefined })}>
          <option value="">Any</option>
          <option value="50">Under 50 lb</option>
          <option value="60">Under 60 lb</option>
          <option value="70">Under 70 lb</option>
        </select>
      </label>

      <fieldset className="flex flex-col gap-1.5 px-1">
        <legend className={`${label} mb-1.5`}>Brand</legend>
        <div className="flex flex-wrap gap-1.5">
          {brands.map((b) => (
            <button key={b} type="button" aria-pressed={f.brands.includes(b)} className={chip(f.brands.includes(b))} onClick={() => set({ brands: toggleIn(f.brands, b) })}>
              {b}
            </button>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
