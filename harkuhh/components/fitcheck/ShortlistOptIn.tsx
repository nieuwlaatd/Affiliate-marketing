'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import type { EBike } from '@/lib/types';
import { toSavedBike, useSaved } from '@/lib/saved';
import { trackPriceAlertsSignup } from '@/lib/analytics';
import AsyncLabel from '@/components/AsyncLabel';
import { useDelayedPending } from '@/lib/use-delayed-pending';
import { haptic } from '@/lib/haptics';

/**
 * "Email me this shortlist" onder de Fit Check-resultaten: de lead magnet uit de
 * contentstrategie. Hergebruikt /api/price-alerts (source "fitcheck" stuurt de
 * shortlist-mail) en zet de fietsen ook in Saved, zodat alerts en garage gelijk lopen.
 * Geef een key mee op basis van de slugs, dan reset de status als de shortlist verandert.
 */
export default function ShortlistOptIn({ bikes }: { bikes: EBike[] }) {
  const { alertsEmail, isSaved, toggle, setAlertsEmail } = useSaved();
  const [email, setEmail] = useState(alertsEmail ?? '');
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'not_ready' | 'invalid' | 'error'>('idle');
  const busy = useDelayedPending(status === 'sending');
  const [shaking, setShaking] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const n = bikes.length;
  const label = n === 1 ? 'this bike' : `these ${n} bikes`;

  const failed = (next: 'invalid' | 'error' | 'not_ready') => {
    setStatus(next);
    haptic('error');
    if (next === 'invalid') {
      setShaking(true);
      input.current?.focus();
    }
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return failed('invalid');
    setStatus('sending');
    try {
      const res = await fetch('/api/price-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: address, slugs: bikes.map((b) => b.slug), source: 'fitcheck' }),
      });
      trackPriceAlertsSignup({ n_bikes: n, ok: res.ok, source: 'fitcheck' });
      if (res.ok) {
        // Alleen toevoegen wat nog niet bewaard is: toggle zou een bewaarde fiets weghalen.
        bikes.filter((b) => !isSaved(b.slug)).reverse().forEach((b) => toggle(toSavedBike(b)));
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

  return (
    <section aria-labelledby="optin-title" className="flex flex-col gap-4 rounded-[20px] bg-[var(--asphalt)] p-7 text-[var(--on-asphalt)] sm:p-9">
      <h2 id="optin-title" className="font-display text-[clamp(36px,4vw,52px)] text-[var(--on-asphalt)]">Email me this shortlist</h2>
      {status === 'ok' ? (
        <p className="max-w-[640px] text-base leading-relaxed">
          Sent to <strong>{email.trim()}</strong>. {n === 1 ? 'This bike is' : `These ${n} bikes are`} saved in your garage, and we will email you when one drops in price.{' '}
          <Link href="/saved" className="font-bold text-[var(--on-asphalt)] underline underline-offset-4">See your saved bikes</Link>
        </p>
      ) : (
        <>
          <p className="max-w-[640px] text-base leading-relaxed">
            Get {label} in your inbox with a 3-point check to run before you pay, plus a heads-up when one drops in price. Nothing else, and every email has a one-click unsubscribe.
          </p>
          <form onSubmit={submit} noValidate className="flex flex-wrap gap-2.5">
            <label htmlFor="optin-email" className="sr-only">Email address</label>
            <input
              ref={input}
              id="optin-email"
              aria-invalid={status === 'invalid' || undefined}
              aria-describedby="optin-msg"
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
            <button type="submit" disabled={status === 'sending'} className="cta-primary min-h-[52px] inline-flex items-center rounded-full bg-[var(--cta)] px-6 font-bold text-[var(--cta-ink)] disabled:opacity-50">
              <AsyncLabel busy={busy} busyText="Sending...">Email my shortlist</AsyncLabel>
            </button>
          </form>
        </>
      )}
      <p id="optin-msg" aria-live="polite" className={status === 'invalid' || status === 'error' ? 'text-[15px] font-bold text-[var(--on-asphalt)]' : 'text-sm text-[var(--on-asphalt-muted)]'}>
        {status === 'not_ready' && 'Email is not switched on yet on our side. Tap Save on the bikes above to keep them in this browser.'}
        {status === 'invalid' && 'That email address does not look right. Check it, for example name@gmail.com.'}
        {status === 'error' && 'Something went wrong. Please try again in a minute.'}
      </p>
    </section>
  );
}
