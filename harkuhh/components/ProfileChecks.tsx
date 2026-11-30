'use client';

import Link from 'next/link';
import type { EBike } from '@/lib/types';
import type { StateRule } from '@/lib/ride';
import { isComplete } from '@/lib/ride';
import { useRide } from '@/lib/ride-context';
import { computeChecks } from '@/lib/fit';
import CheckIcon from '@/components/fitcheck/CheckIcon';
import DealerNearYou from '@/components/DealerNearYou';

/** The Fit Check checks on a bike profile, personalised with "Your ride". */
export default function ProfileChecks({ bike, states }: { bike: EBike; states: StateRule[] }) {
  const { ride, ready } = useRide();
  const state = ride.state ? states.find((s) => s.abbr === ride.state) : undefined;
  const checks = computeChecks(bike, ready ? ride : {}, state);
  const personal = ready && isComplete(ride);

  return (
    <section aria-labelledby="profile-checks" className="mb-8 rounded-[18px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="profile-checks" className="font-display text-[34px]">{personal ? 'How it fits your ride' : 'The checks'}</h2>
        <Link href="/how-we-check" className="link-signal text-sm">How we check</Link>
      </div>
      <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {checks.map((c) => (
          <li key={c.key} className="flex items-start gap-2.5 border-b border-[var(--border)] py-2">
            <CheckIcon status={c.status} />
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px]"><strong>{c.label}</strong> {c.value}</span>
              {c.source && <span className="text-xs text-[var(--muted)]">{c.source}</span>}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 empty:hidden">
        <DealerNearYou brand={bike.brand} stateName={state?.name} />
      </div>
      {!personal && (
        <p className="mt-4 text-[15px]">
          Want these checks against your own size, weight and state?{' '}
          <Link href="/fit-check" className="link-signal font-semibold">Take the 60-second Fit Check</Link>.
        </p>
      )}
    </section>
  );
}
