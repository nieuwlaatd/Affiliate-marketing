'use client';

import Link from 'next/link';
import { useRide } from '@/lib/ride-context';
import { answeredCount, budgetOf, formatHeight, isComplete, useOf } from '@/lib/ride';
import { RIDE_EDIT } from './nav';
import RollingNumber from '@/components/RollingNumber';

/** "Your ride" in the left rail: the Fit Check answers, which act as filters. */
export default function RideSummary({ onNavigate }: { onNavigate?: () => void }) {
  const { ride, ready } = useRide();
  const rows = [
    { label: 'Budget', value: budgetOf(ride.budget)?.label, href: RIDE_EDIT.budget },
    { label: "What it's for", value: useOf(ride.use)?.label, href: RIDE_EDIT.use },
    { label: 'You', value: ride.heightIn && ride.weightLb ? `${formatHeight(ride.heightIn)} · ${ride.weightLb} lb` : undefined, href: RIDE_EDIT.you },
    { label: 'State', value: ride.state, href: RIDE_EDIT.state },
  ];
  const complete = isComplete(ride);

  return (
    <section aria-label="Your ride" className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="font-display text-[22px] text-[var(--on-asphalt)]">Your ride</h2>
        <span className="text-xs text-[var(--on-asphalt-muted)]">{ready ? <><RollingNumber value={answeredCount(ride)} /> of 4 set</> : ''}</span>
      </div>
      {rows.map((r) => (
        <Link
          key={r.label}
          href={r.href}
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-[12px] bg-[var(--asphalt-raised)] px-3 py-2.5 text-sm text-[var(--on-asphalt)] hover:bg-[var(--asphalt-hover)]"
        >
          <span>{r.label}</span>
          {r.value ? (
            <strong className="text-right font-bold text-[var(--on-asphalt)]">{r.value}</strong>
          ) : (
            <span className="text-[var(--on-asphalt-muted)]">{ready ? 'Set' : ''}</span>
          )}
        </Link>
      ))}
      {complete ? (
        <Link
          href="/fit-check/results"
          onClick={onNavigate}
          className="press mt-1 flex min-h-11 items-center justify-center rounded-full border-2 border-[var(--on-asphalt)] px-4 text-sm font-bold text-[var(--on-asphalt)] hover:bg-[var(--asphalt-hover)]"
        >
          See your 3 bikes
        </Link>
      ) : (
        <p className="mx-1 mt-1 text-[13px] leading-relaxed text-[var(--on-asphalt-muted)]">
          These answers filter every page. Change one and your bikes update.
        </p>
      )}
    </section>
  );
}
