'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { EBike } from '@/lib/types';
import type { BuyInfo } from '@/lib/buy';
import { useRide } from '@/lib/ride-context';
import { DISTANCES, isComplete, type RideProfile, type StateRule } from '@/lib/ride';
import { matchBikes } from '@/lib/fit';
import { trackFitCheckRefined, trackFitCheckResults } from '@/lib/analytics';
import RouteProgress from './RouteProgress';
import ResultCard from './ResultCard';
import CheckIcon from './CheckIcon';
import ShortlistOptIn from './ShortlistOptIn';
import RankedList from './RankedList';

const selectClass =
  'min-h-11 rounded-[10px] border-2 border-[var(--border)] bg-[var(--card-bg)] px-3 text-[15px] text-[var(--foreground)]';

export default function ResultsClient({ bikes, states, buyMap }: { bikes: EBike[]; states: StateRule[]; buyMap?: Record<string, BuyInfo> }) {
  const { ride, ready, setRide } = useRide();
  const result = useMemo(() => matchBikes(bikes, ride, states, 3, buyMap), [bikes, ride, states, buyMap]);
  const lastTracked = useRef('');
  // Komt de bezoeker net uit de Fit Check? Dan rijdt het fietsje van halte 3 naar de finish (peak-end).
  const [arriveFrom] = useState<number | undefined>(() => {
    try {
      return typeof window !== 'undefined' && sessionStorage.getItem('bbfm-ride-to-results') ? 2 : undefined;
    } catch {
      return undefined;
    }
  });
  useEffect(() => {
    try { sessionStorage.removeItem('bbfm-ride-to-results'); } catch {}
  }, []);

  useEffect(() => {
    if (!ready || !isComplete(ride)) return;
    const key = JSON.stringify(ride);
    if (key === lastTracked.current) return;
    lastTracked.current = key;
    trackFitCheckResults({ n_results: result.matches.length, in_budget: result.inBudget, budget: ride.budget, use: ride.use, state: ride.state });
  }, [ready, ride, result]);

  const refine = <K extends keyof RideProfile>(key: K, value: RideProfile[K]) => {
    setRide({ [key]: value } as Partial<RideProfile>);
    trackFitCheckRefined({ chip: key, value: String(value ?? '') });
  };

  if (!ready) {
    return <div className="mx-auto max-w-[1060px] px-4 py-16 text-[var(--muted)] sm:px-8">Loading your ride...</div>;
  }

  if (!isComplete(ride)) {
    return (
      <div className="mx-auto flex max-w-[1060px] flex-col gap-6 px-4 py-12 sm:px-8">
        <RouteProgress step={0} />
        <h1 className="font-display text-[clamp(44px,5vw,72px)]">Answer 3 questions first</h1>
        <p className="max-w-[600px] text-[17px] leading-relaxed">We need your budget, what you&apos;ll ride for and your height and weight to pick bikes that fit you.</p>
        <Link href="/fit-check" className="cta-primary inline-flex min-h-14 items-center self-start rounded-full bg-[var(--cta)] px-7 text-[17px] font-bold text-[var(--cta-ink)]">
          Start the Fit Check
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-[1060px] flex-col gap-6 px-4 py-8 sm:px-8">
      <RouteProgress step={3} arriveFrom={arriveFrom} />

      <div className="flex flex-col gap-2.5">
        <h1 className="font-display text-[clamp(48px,6vw,80px)]">
          {result.passed > 3
            ? 'Your 3 best fits'
            : result.matches.length === 3
              ? '3 bikes that fit your ride'
              : result.matches.length > 0
                ? 'Bikes that fit your ride'
                : 'No bike passed for these answers'}
        </h1>
        <p className="max-w-[680px] text-[17px] leading-relaxed">
          We checked {result.inBudget} bikes in your budget against your size and how you ride.{' '}
          {result.passed > result.matches.length
            ? `${result.passed} passed. These ${result.matches.length} fit you best, and the other ${result.passed - result.matches.length} are ranked below them.`
            : `${result.passed} passed.`}{' '}
          Change anything below or in the left menu and this list updates.
        </p>
      </div>

      <section id="refine" aria-label="Refine your ride" className="flex flex-wrap items-end gap-3 rounded-[16px] bg-[var(--surface)] p-4">
        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          Your state
          <select className={selectClass} value={ride.state ?? ''} onChange={(e) => refine('state', e.target.value || undefined)}>
            <option value="">Choose a state</option>
            {states.map((s) => <option key={s.abbr} value={s.abbr}>{s.name}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          Ride length
          <select className={selectClass} value={ride.distance ?? ''} onChange={(e) => refine('distance', e.target.value ? Number(e.target.value) : undefined)}>
            <option value="">Any</option>
            {DISTANCES.map((d) => <option key={d} value={d}>Up to {d} mi</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          Frame
          <select className={selectClass} value={ride.frame ?? 'any'} onChange={(e) => refine('frame', e.target.value as RideProfile['frame'])}>
            <option value="any">Any</option>
            <option value="step-through">Step-through (easy on and off)</option>
            <option value="step-over">Step-over</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          Throttle
          <select className={selectClass} value={ride.throttle ?? 'any'} onChange={(e) => refine('throttle', e.target.value as RideProfile['throttle'])}>
            <option value="any">Doesn&apos;t matter</option>
            <option value="yes">Must have one</option>
            <option value="no">Prefer pedal-only</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          Who&apos;s riding
          <select className={selectClass} value={ride.rider ?? 'me'} onChange={(e) => refine('rider', e.target.value as RideProfile['rider'])}>
            <option value="me">Me (adult)</option>
            <option value="teen">My teen</option>
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2 text-[15px] font-semibold">
          <input type="checkbox" className="harkuhh-checkbox" checked={!!ride.stairs} onChange={(e) => refine('stairs', e.target.checked)} />
          Stairs or small storage
        </label>
      </section>

      {ride.rider === 'teen' && (
        <p className="rounded-[14px] border-2 border-[var(--heads-up)] bg-[var(--card-bg)] p-4 text-[15px] leading-relaxed">
          <strong>Buying for a teen?</strong> Many fast &quot;e-bikes&quot; sold to teens (Surron, Talaria and similar) are legally electric motorcycles: they need a license and registration and are not allowed on bike paths. Below we flag any bike that may not count as an e-bike, and Class 3, which most states limit to riders 16 and older.
        </p>
      )}

      {result.matches.length === 0 && (
        <div className="rounded-[16px] bg-[var(--card-bg)] p-6 text-[16px] leading-relaxed">
          No bike in this budget passed the checks for your answers. Try a higher budget, set the frame and throttle to &quot;Any&quot;, or{' '}
          <Link href="/fit-check?step=budget" className="link-signal">change your budget</Link>.
        </div>
      )}

      {/* Kopieen van 1 element: 70ms uit elkaar (3 items). Bij verfijnen komen alleen nieuwe fietsen binnen. */}
      {result.matches.length > 0 && (
        <div className="stagger flex flex-col gap-6" style={{ '--stagger-gap': 'var(--stagger-few)' } as React.CSSProperties}>
          {result.matches.map((m, i) => (
            <ResultCard key={m.bike.slug} match={m} rank={i + 1} distance={ride.distance} stateName={states.find((s) => s.abbr === ride.state)?.name} />
          ))}
        </div>
      )}

      {result.matches.length > 0 && (
        <ShortlistOptIn key={result.matches.map((m) => m.bike.slug).join('|')} bikes={result.matches.map((m) => m.bike)} />
      )}

      <RankedList
        key={JSON.stringify(ride)}
        rest={result.ranked.slice(result.matches.length)}
        total={result.passed}
        start={result.matches.length + 1}
      />

      {result.inBudget > 0 && (
        <p className="text-base leading-relaxed">
          Want to filter further, by brand, motor or range?{' '}
          <Link href="/bikes" className="link-signal font-semibold">See all bikes with your filters</Link>.
        </p>
      )}

      {result.cheapestNote && (
        <section className="flex flex-wrap items-center gap-5 rounded-[16px] bg-[var(--card-bg)] p-6">
          <h2 className="font-display flex-[1_1_240px] text-[36px]">Why not the cheapest one?</h2>
          <p className="flex-[2_1_420px] text-base leading-relaxed">{result.cheapestNote} Cheap is fine. Cheap and wrong for you is not.</p>
        </section>
      )}

      <section aria-label="What the marks mean" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
        <span className="flex items-center gap-2"><CheckIcon status="ok" size={16} /> Checked, with source</span>
        <span className="flex items-center gap-2"><CheckIcon status="warn" size={16} /> Worth knowing before you buy</span>
        <span className="flex items-center gap-2"><CheckIcon status="unknown" size={16} /> Not verified yet</span>
      </section>

      <p className="text-sm leading-relaxed text-[var(--muted)]">
        We may earn a commission if you buy through these links. It never changes the order: bikes are ranked only by fit and checks.{' '}
        <Link href="/how-we-check" className="link-signal">How we check</Link>.
      </p>
    </div>
  );
}
