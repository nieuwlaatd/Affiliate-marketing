'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import type { EBike } from '@/lib/types';
import type { StateRule } from '@/lib/ride';
import { useRide } from '@/lib/ride-context';
import { useSaved } from '@/lib/saved';
import { computeChecks } from '@/lib/fit';
import { trackPriceAlertsSignup } from '@/lib/analytics';
import AffiliateLink from '@/components/AffiliateLink';
import CheckIcon from '@/components/fitcheck/CheckIcon';
import AsyncLabel from '@/components/AsyncLabel';
import UndoToast from '@/components/UndoToast';
import { useDelayedPending } from '@/lib/use-delayed-pending';
import { haptic } from '@/lib/haptics';
import type { SavedBike } from '@/lib/saved';
import { Icon } from '@/components/Icon';
import { ShortlistProvider, useShortlist } from '@/lib/shortlist-context';

const MAX_COMPARE = 3;

/**
 * "Compare these": zet de gekozen bewaarde fietsen in de compare-lijst en opent /compare.
 * /saved heeft geen eigen ShortlistProvider, dus deze knop krijgt er een (zelfde localStorage).
 */
function CompareSavedAction({ picked }: { picked: SavedBike[] }) {
  return (
    <ShortlistProvider>
      <CompareSavedLink picked={picked} />
    </ShortlistProvider>
  );
}

function CompareSavedLink({ picked }: { picked: SavedBike[] }) {
  const { restoreShortlist } = useShortlist();
  // Niveau 2 (solid): de gele CTA op deze pagina is Check price bij de eerste fiets.
  const cls =
    'press inline-flex min-h-12 flex-none items-center gap-2 rounded-full border-2 border-[var(--foreground)] bg-[var(--foreground)] px-5 text-[15px] font-bold text-[var(--background)]';
  const label = `Compare these (${picked.length})`;
  if (picked.length < 2) {
    return (
      <button type="button" disabled className={`${cls} disabled:opacity-50`}>
        <Icon name="compare" size={18} />
        {label}
      </button>
    );
  }
  return (
    <Link
      href={`/compare?bikes=${picked.map((b) => b.slug).join(',')}`}
      onClick={() => restoreShortlist(picked.map(({ slug, brand, model, image }) => ({ slug, brand, model, image })))}
      className={cls}
    >
      <Icon name="compare" size={18} />
      {label}
    </Link>
  );
}

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

function PriceSince({ saved, now, savedAt }: { saved: number; now: number; savedAt: string }) {
  const diff = now - saved;
  const when = savedAt ? new Date(savedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  if (Math.abs(diff) < 1) return <span className="text-sm text-[var(--muted)]">Same price as when you saved it{when ? ` (${when})` : ''}</span>;
  if (diff < 0) return <span className="text-sm font-bold text-[var(--highway)]">Dropped {usd(-diff)} since you saved it</span>;
  return <span className="text-sm font-semibold text-[var(--heads-up)]">Up {usd(diff)} since you saved it</span>;
}

export default function SavedClient({ bikes, states }: { bikes: EBike[]; states: StateRule[] }) {
  const { ready, items, alertsEmail, remove, restore, setAlertsEmail } = useSaved();
  const { ride } = useRide();
  const state = ride.state ? states.find((s) => s.abbr === ride.state) : undefined;
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'not_ready' | 'invalid' | 'error'>('idle');
  // Async-knop: meteen uit, spinner pas na 300ms, dan minstens 500ms.
  const busy = useDelayedPending(status === 'sending');
  const [shaking, setShaking] = useState(false);
  const emailInput = useRef<HTMLInputElement>(null);
  // Optimistisch verwijderen met Undo, geen confirm.
  const [undo, setUndo] = useState<{ id: number; bike: SavedBike; index: number } | null>(null);

  // Compare-keuze: standaard de nieuwste 3 die nog in de catalogus staan (compare kan alleen die tonen).
  const [picked, setPicked] = useState<string[] | null>(null);
  const comparable = items.filter((i) => bikes.some((b) => b.slug === i.slug));
  const pickedSlugs = (picked ?? comparable.slice(0, MAX_COMPARE).map((i) => i.slug)).filter((s) => comparable.some((i) => i.slug === s));
  const pickedBikes = comparable.filter((i) => pickedSlugs.includes(i.slug));
  const togglePick = (slug: string) =>
    setPicked(
      pickedSlugs.includes(slug)
        ? pickedSlugs.filter((s) => s !== slug)
        : pickedSlugs.length < MAX_COMPARE
          ? [...pickedSlugs, slug]
          : pickedSlugs,
    );

  const undoSeq = useRef(0);
  const removeWithUndo = (bike: SavedBike, index: number) => {
    remove(bike.slug);
    undoSeq.current += 1;
    setUndo({ id: undoSeq.current, bike, index });
  };

  const failed = (next: 'invalid' | 'error' | 'not_ready') => {
    setStatus(next);
    haptic('error');
    if (next === 'invalid') {
      setShaking(true);
      emailInput.current?.focus();
    }
  };

  async function turnOnAlerts(e: React.FormEvent) {
    e.preventDefault();
    const address = (alertsEmail ?? email).trim();
    if (items.length === 0) return;
    // Zelf valideren bij submit (noValidate), zodat de fout naast het veld staat en het veld schudt.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return failed('invalid');
    setStatus('sending');
    try {
      const res = await fetch('/api/price-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: address, slugs: items.map((i) => i.slug) }),
      });
      const ok = res.ok;
      trackPriceAlertsSignup({ n_bikes: items.length, ok, source: 'saved' });
      if (ok) {
        setAlertsEmail(address);
        setStatus('ok');
        haptic('success');
      } else if (res.status === 503) failed('not_ready');
      else if (res.status === 400) failed('invalid');
      else failed('error');
    } catch {
      failed('error');
    }
  }

  if (!ready) return <div className="mx-auto max-w-[1060px] px-4 py-16 text-[var(--muted)] sm:px-8">Loading your saved bikes...</div>;

  return (
    <div className="mx-auto flex max-w-[1060px] flex-col gap-6 px-4 py-8 sm:px-8">
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Your garage</span>
        <h1 className="font-display text-[clamp(48px,6vw,80px)]">Saved bikes</h1>
        <p className="max-w-[640px] text-[17px] leading-relaxed">
          Saved in this browser. We keep the price from the day you saved each bike, so you can see when it drops.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[16px] bg-[var(--card-bg)] p-6">
          <p className="text-[17px]">No saved bikes yet. Tap <strong>Save</strong> on any bike in your Fit Check results or on a bike page.</p>
          <Link href="/fit-check" className="cta-primary inline-flex min-h-12 items-center rounded-full bg-[var(--cta)] px-6 font-bold text-[var(--cta-ink)]">
            Find bikes that fit you
          </Link>
        </div>
      ) : (
        <>
        {comparable.length >= 2 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[var(--card-bg)] p-4 sm:px-5">
            <p className="text-[15px]">Pick up to {MAX_COMPARE} and see them side by side, with your checks.</p>
            <CompareSavedAction picked={pickedBikes} />
          </div>
        )}
        <ul className="flex flex-col gap-4">
          {items.map((item, index) => {
            const current = bikes.find((b) => b.slug === item.slug);
            const checks = current ? computeChecks(current, ride, state) : [];
            const inCompare = pickedSlugs.includes(item.slug);
            const compareFull = !inCompare && pickedSlugs.length >= MAX_COMPARE;
            const brandSlug = item.brand.toLowerCase().replace(/\s+/g, '-');
            return (
              <li key={item.slug} className="flex flex-wrap items-center gap-5 rounded-[18px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-4 sm:p-5">
                <div className="relative h-[110px] w-[150px] flex-none overflow-hidden rounded-[12px] bg-[var(--surface)]">
                  {item.image && <Image src={item.image} alt={`${item.brand} ${item.model}`} fill sizes="150px" className="object-contain p-2" />}
                </div>
                <div className="flex min-w-0 flex-[999_1_300px] flex-col gap-1.5">
                  <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{item.brand}</span>
                  <Link href={`/bikes/${brandSlug}/${item.slug}`} className="font-display text-[32px] hover:underline">{item.model}</Link>
                  {current ? (
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-display text-[28px]">{usd(current.price)}</span>
                      <PriceSince saved={item.price} now={current.price} savedAt={item.savedAt} />
                    </div>
                  ) : (
                    <span className="text-sm text-[var(--heads-up)]">No longer listed. It may be sold out or discontinued.</span>
                  )}
                  {checks.length > 0 && (
                    <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px]" aria-label="Checks">
                      {checks.map((c) => (
                        <li key={c.key} className="flex items-center gap-1.5"><CheckIcon status={c.status} size={15} />{c.label}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {current && current.available !== false && (
                    <AffiliateLink
                      href={current.affiliateUrl}
                      brand={current.brand}
                      model={current.model}
                      slug={current.slug}
                      price={current.price}
                      network={current.affiliateNetwork} tagged={current.affiliateTagged}
                      cta="check_price"
                      source="saved"
                      // DESIGN.md 4A: één gele CTA per view; de rest dezelfde actie op niveau 2.
                      className={
                        index === 0
                          ? 'cta-primary inline-flex min-h-12 items-center rounded-full bg-[var(--cta)] px-5 text-[15px] font-bold text-[var(--cta-ink)]'
                          : 'press inline-flex min-h-12 items-center rounded-full border-2 border-[var(--foreground)] bg-[var(--foreground)] px-5 text-[15px] font-bold text-[var(--background)]'
                      }
                    >
                      Check price
                    </AffiliateLink>
                  )}
                  {current && comparable.length >= 2 && (
                    // Compare-toggle (DESIGN.md 7): niveau 3, gekozen = asfalt. Max 3, dan aria-disabled.
                    <button
                      type="button"
                      aria-pressed={inCompare}
                      aria-disabled={compareFull || undefined}
                      title={compareFull ? `Compare holds ${MAX_COMPARE} bikes. Unpick one first.` : undefined}
                      onClick={(e) => {
                        if (compareFull) return;
                        haptic('tap', e);
                        togglePick(item.slug);
                      }}
                      className={`press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] px-5 text-[15px] font-semibold aria-disabled:opacity-50 ${
                        inCompare ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] hover:bg-[var(--surface)]'
                      }`}
                    >
                      <span className="icon-swap" data-on={inCompare || undefined}>
                        <Icon name="plus" size={16} className="swap-off" />
                        <Icon name="check" size={16} className="swap-on" />
                      </span>
                      {inCompare ? 'In compare' : 'Compare'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeWithUndo(item, index)}
                    aria-label={`Remove ${item.brand} ${item.model}`}
                    className="press inline-flex min-h-12 items-center rounded-full border-2 border-[var(--asphalt)] px-5 text-[15px] font-semibold hover:bg-[var(--surface)]"
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        </>
      )}

      <section id="alerts" aria-labelledby="alerts-title" className="flex scroll-mt-24 flex-col gap-4 rounded-[20px] bg-[var(--asphalt)] p-7 text-[var(--on-asphalt)] sm:p-9">
        <h2 id="alerts-title" className="font-display text-[clamp(36px,4vw,52px)] text-[var(--on-asphalt)]">Price-drop alerts</h2>
        {alertsEmail && status !== 'ok' ? (
          <>
            <p className="max-w-[640px] text-base leading-relaxed">
              Alerts are on for <strong>{alertsEmail}</strong>. We email you when a saved bike drops in price. Saved a new bike? Update your alerts so it is included.
            </p>
            <form onSubmit={turnOnAlerts}>
              <button type="submit" disabled={status === 'sending' || items.length === 0} className="min-h-12 press inline-flex items-center rounded-full bg-[var(--on-asphalt)] px-6 font-bold text-[var(--asphalt)] hover:bg-white disabled:opacity-50">
                <AsyncLabel busy={busy} busyText="Updating...">Update alerts ({items.length} {items.length === 1 ? 'bike' : 'bikes'})</AsyncLabel>
              </button>
            </form>
          </>
        ) : status === 'ok' ? (
          <p className="max-w-[640px] text-base leading-relaxed">
            Done. We will email <strong>{alertsEmail}</strong> when one of your {items.length} saved bikes drops in price. Every email has a one-click unsubscribe link.
          </p>
        ) : (
          <>
            <p className="max-w-[640px] text-base leading-relaxed">
              Wait for the right price. Leave your email and we tell you when one of your saved bikes gets cheaper. Nothing else, and you can unsubscribe in one click.
            </p>
            <form onSubmit={turnOnAlerts} noValidate className="flex flex-wrap gap-2.5">
              <label htmlFor="alerts-email" className="sr-only">Email address</label>
              <input
                ref={emailInput}
                id="alerts-email"
                aria-invalid={status === 'invalid' || undefined}
                aria-describedby="alerts-msg"
                onAnimationEnd={() => setShaking(false)}
                type="email"
                required
                autoComplete="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'invalid') setStatus('idle');
                }}
                className={`${shaking ? 'shake ' : ''}min-h-[52px] flex-[1_1_240px] rounded-full border-2 ${status === 'invalid' ? 'border-[var(--heads-up)]' : 'border-[var(--on-asphalt)]'} bg-[var(--card-bg)] px-5 text-base text-[var(--foreground)]`}
              />
              <button type="submit" disabled={status === 'sending' || items.length === 0} className="min-h-[52px] press inline-flex items-center rounded-full bg-[var(--on-asphalt)] px-6 font-bold text-[var(--asphalt)] hover:bg-white disabled:opacity-50">
                <AsyncLabel busy={busy} busyText="Turning on...">Turn on alerts</AsyncLabel>
              </button>
            </form>
            {items.length === 0 && <p className="text-sm text-[var(--on-asphalt-muted)]">Save a bike first, then turn on alerts for it.</p>}
          </>
        )}
        <p id="alerts-msg" aria-live="polite" className={status === 'invalid' || status === 'error' ? 'text-[15px] font-bold text-[var(--on-asphalt)]' : 'text-sm text-[var(--on-asphalt-muted)]'}>
          {status === 'not_ready' && 'Price alerts are not switched on yet on our side. Your bikes stay saved in this browser; please try again later.'}
          {status === 'invalid' && 'That email address does not look right. Check it, for example name@gmail.com.'}
          {status === 'error' && 'Something went wrong. Please try again in a minute.'}
        </p>
      </section>

      {undo && (
        <UndoToast
          key={undo.id}
          id={undo.id}
          message={`Removed ${undo.bike.brand} ${undo.bike.model}.`}
          onUndo={() => restore(undo.bike, undo.index)}
          onDone={() => setUndo(null)}
        />
      )}
    </div>
  );
}
