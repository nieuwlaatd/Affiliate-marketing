'use client';

import { useState } from 'react';
import type { Match } from '@/lib/fit';
import RankedRow from './RankedRow';

const PAGE = 10;

/**
 * "All N bikes that fit you, in order": every bike that passed, after the top 3.
 * `start` is the rank of the first row (4). Geef een key mee op basis van de antwoorden,
 * dan gaat "Show more" terug naar 10 als de bezoeker iets verandert.
 */
export default function RankedList({ rest, total, start }: { rest: Match[]; total: number; start: number }) {
  const [limit, setLimit] = useState(PAGE);
  if (rest.length === 0) return null;
  const left = rest.length - limit;

  return (
    <section aria-labelledby="ranked-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <h2 id="ranked-heading" className="font-display text-[clamp(32px,4vw,44px)]">All {total} bikes that fit you, in order</h2>
        <p className="max-w-[680px] text-base leading-relaxed text-[var(--muted)]">
          Your top {start - 1} are above. These {rest.length} passed the same checks and are ranked the same way: fit to how you ride, real range against your ride, then the checks.
        </p>
      </div>

      <ol start={start} className="flex flex-col gap-2.5">
        {rest.slice(0, limit).map((m, i) => (
          <RankedRow key={m.bike.slug} match={m} rank={start + i} />
        ))}
      </ol>

      {left > 0 && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + PAGE)}
          className="press inline-flex min-h-12 items-center self-center rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-6 font-semibold hover:bg-[var(--surface)]"
        >
          Show more ({left} left)
        </button>
      )}
    </section>
  );
}
