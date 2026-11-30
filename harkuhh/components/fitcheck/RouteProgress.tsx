'use client';

import { useEffect, useState } from 'react';
import { RouteBike } from '@/components/Icon';

const STOPS = ['Budget', 'Ride', 'You', 'Your 3 bikes'];
const PCT = [0, 33.3, 66.6, 100];

/**
 * The Fit Check as a road trip: an asphalt road with a yellow center line that
 * grows as you answer, and a bike that rides to the next stop.
 * `step` 0..3 (3 = finish). `arriveFrom`: start at that stop and ride to `step`
 * once mounted (used when the Fit Check hands over to the results).
 *
 * Motion (DESIGN.md 8): the road is revealed with clip-path, the bike moves with
 * translate, both on --dur-ride / --ease-in-out. Nothing animates width or left.
 */
export default function RouteProgress({ step, arriveFrom }: { step: number; arriveFrom?: number }) {
  const target = Math.min(Math.max(step, 0), 3);
  const [shown, setShown] = useState(arriveFrom ?? target);

  useEffect(() => {
    if (shown === target) return;
    // Two frames, so the start position paints before the bike rides off.
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setShown(target));
    });
    return () => cancelAnimationFrame(id);
  }, [target, shown]);

  const pct = PCT[shown];
  return (
    <div className="rounded-[18px] bg-[var(--surface)] px-5 pb-4 pt-5 sm:px-7">
      <div className="@container relative mx-3 h-10" aria-hidden="true" style={{ '--pct': pct } as React.CSSProperties}>
        <div className="absolute inset-x-0 top-[30px] border-t-4 border-dashed border-[var(--foreground)] opacity-25" />
        <div className="road route-done absolute inset-x-0 top-[26px] h-3 rounded-md" />
        <span className="route-bike absolute left-[-22px] top-0">
          <RouteBike />
        </span>
      </div>
      <ol aria-label="Fit Check progress" className="mt-2.5 grid grid-cols-4 gap-2 text-sm font-semibold">
        {STOPS.map((label, i) => {
          const done = i < target;
          const active = i === target;
          return (
            <li
              key={label}
              aria-current={active ? 'step' : undefined}
              className={`flex items-center gap-2 ${i === 3 ? 'justify-end' : i > 0 ? 'justify-center' : ''}`}
            >
              <span
                className={`grid h-7 w-7 flex-none place-items-center rounded-full text-[13px] ${
                  done
                    ? 'bg-[var(--foreground)] text-[var(--background)]'
                    : active
                      ? 'bg-[var(--foreground)] text-[var(--background)] ring-2 ring-[var(--foreground)] ring-offset-2 ring-offset-[var(--surface)]'
                      : 'border-2 border-[var(--muted)] text-[var(--muted)]'
                }`}
              >
                {i + 1}
              </span>
              <span className={`hidden sm:inline ${i > target ? 'text-[var(--muted)]' : ''}`}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
