'use client';

import Link from 'next/link';
import { useRide } from '@/lib/ride-context';
import { Icon } from '@/components/Icon';

export interface StateLaw {
  abbr: string;
  name: string;
  classSystem: boolean;
  licenseRequired: boolean;
  helmetRequired: string;
  maxSpeed: string;
  bikePaths: string;
  lawSummary: string;
}

/** Pick a state, see its e-bike rules. Uses the state from "Your ride" when set. */
export default function StateLawCheck({ states }: { states: StateLaw[] }) {
  const { ride, ready, setRide } = useRide();
  const current = ready && ride.state ? states.find((s) => s.abbr === ride.state) : undefined;

  return (
    <section aria-labelledby="state-check" className="my-10 flex flex-col gap-4 rounded-[20px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-6 sm:p-7">
      <h2 id="state-check" className="font-display text-[clamp(32px,4vw,44px)]">Check your state</h2>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Where do you ride?
        <select
          value={current?.abbr ?? ''}
          onChange={(e) => setRide({ state: e.target.value || undefined })}
          className="min-h-12 max-w-[320px] rounded-[10px] border-2 border-[var(--border)] bg-[var(--background)] px-3 text-base text-[var(--foreground)]"
        >
          <option value="">Choose a state</option>
          {states.map((s) => <option key={s.abbr} value={s.abbr}>{s.name}</option>)}
        </select>
      </label>

      {/* Kiezen gaat vaak met het toetsenbord: geen animatie, wel een live region zodat het resultaat wordt voorgelezen. */}
      <div aria-live="polite" className="contents">
      {current ? (
        <div className="flex flex-col gap-4">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[12px] bg-[var(--surface)] p-4">
              <dt className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Three-class system</dt>
              <dd className="mt-1 text-[15px] font-semibold">{current.classSystem ? 'Yes, Class 1, 2 and 3' : 'No: its own rules, check below'}</dd>
            </div>
            <div className="rounded-[12px] bg-[var(--surface)] p-4">
              <dt className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">License or registration</dt>
              <dd className={`mt-1 text-[15px] font-semibold ${current.licenseRequired ? 'text-[var(--heads-up)]' : ''}`}>{current.licenseRequired ? 'Required' : 'Not required for legal e-bikes'}</dd>
            </div>
            <div className="rounded-[12px] bg-[var(--surface)] p-4">
              <dt className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Top assisted speed</dt>
              <dd className="mt-1 text-[15px]">{current.maxSpeed}</dd>
            </div>
            <div className="rounded-[12px] bg-[var(--surface)] p-4">
              <dt className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Bike paths</dt>
              <dd className="mt-1 text-[15px]">{current.bikePaths}</dd>
            </div>
          </dl>
          <p className="text-[15px] leading-relaxed"><strong>Helmets:</strong> {current.helmetRequired}</p>
          <p className="text-[15px] leading-relaxed">{current.lawSummary}</p>
          <p className="text-[13px] text-[var(--muted)]">
            Cities and counties can add their own rules, for example on paths, sidewalks or minimum ages. This is a summary, not legal advice. Your state is now saved in &quot;Your ride&quot;, so the Fit Check will check every bike against it.
          </p>
        </div>
      ) : (
        <p className="text-[15px] text-[var(--muted)]">Pick a state to see its classes, license rules, helmet rules and where you can ride.</p>
      )}
      </div>
      {current && (
        <Link href="/fit-check" className="cta-primary inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-[var(--cta)] px-5 font-bold text-[var(--cta-ink)]">
          Find bikes that are legal in {current.name}
          <Icon name="arrow-right" size={18} />
        </Link>
      )}
    </section>
  );
}
