'use client';

import { useState } from 'react';
import { ASSIST, BUY_AGAIN, LIMITS, TERRAIN } from '@/lib/owner-reports';
import { trackOwnerReportSubmitted } from '@/lib/analytics';
import AsyncLabel from '@/components/AsyncLabel';
import { useDelayedPending } from '@/lib/use-delayed-pending';
import { haptic } from '@/lib/haptics';

const field = 'min-h-12 w-full rounded-[10px] border-2 border-[var(--border)] bg-[var(--card-bg)] px-3 text-base text-[var(--foreground)]';
const labelCls = 'flex flex-col gap-1.5 text-[15px] font-semibold';
const hint = 'text-[13px] font-normal text-[var(--muted)]';
const NOT_LISTED = '__other';

/** Veldnamen zoals de API ze teruggeeft, met een uitleg die de bezoeker helpt. */
const FIELD_MSG: Record<string, string> = {
  bike: 'Pick your bike, or choose "Not in the list" and type its name.',
  purchasedMonth: 'Add the month you bought it (not in the future).',
  riderWeightLb: `Add your weight with what you usually carry (${LIMITS.weightMin} to ${LIMITS.weightMax} lb).`,
  rangeMi: `Add the miles you get on a full charge (${LIMITS.rangeMin} to ${LIMITS.rangeMax}).`,
  terrain: 'Choose the kind of roads you ride.',
  assist: 'Choose the assist level you use most.',
  buyAgain: 'Tell us if you would buy it again.',
  advice: `Write at least ${LIMITS.adviceMin} characters of advice for the next buyer.`,
  publicName: 'Add a first name or nickname to show with your report.',
  state: 'Choose your state.',
  email: 'That email address does not look right. Check it, for example name@gmail.com.',
  consent: 'Tick the box to confirm you own the bike and agree we may publish your report.',
};

export default function OwnerReportForm({ bikes, states }: { bikes: { slug: string; label: string }[]; states: { abbr: string; name: string }[] }) {
  const [bike, setBike] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'invalid' | 'not_ready' | 'error'>('idle');
  const [bad, setBad] = useState<string[]>([]);
  const busy = useDelayedPending(status === 'sending');
  const listed = bike !== '' && bike !== NOT_LISTED;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? '');
    const body = {
      bikeSlug: listed ? bike : '',
      bikeText: listed ? '' : get('bikeText'),
      purchasedMonth: get('purchasedMonth'),
      riderWeightLb: Number(get('riderWeightLb')),
      rangeMi: Number(get('rangeMi')),
      terrain: get('terrain'),
      assist: get('assist'),
      buyAgain: get('buyAgain'),
      problems: get('problems'),
      advice: get('advice'),
      publicName: get('publicName'),
      state: get('state'),
      email: get('email'),
      consent: fd.get('consent') === 'on',
      notifyResults: fd.get('notifyResults') === 'on',
      website: get('website'),
    };
    setStatus('sending');
    try {
      const res = await fetch('/api/owner-reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      trackOwnerReportSubmitted({ ok: res.ok, listed, notify: body.notifyResults });
      if (res.ok) {
        setStatus('ok');
        haptic('success');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      haptic('error');
      if (res.status === 400) {
        const data = (await res.json().catch(() => ({}))) as { fields?: string[] };
        setBad(data.fields ?? []);
        setStatus('invalid');
      } else setStatus(res.status === 503 ? 'not_ready' : 'error');
    } catch {
      haptic('error');
      setStatus('error');
    }
  }

  if (status === 'ok') {
    return (
      <section aria-live="polite" className="flex flex-col gap-3 rounded-[20px] bg-[var(--asphalt)] p-7 text-[var(--on-asphalt)] sm:p-9">
        <h2 className="font-display text-[clamp(36px,4vw,52px)] text-[var(--on-asphalt)]">Thank you</h2>
        <p className="max-w-[640px] text-base leading-relaxed">
          We got your report. Within a few days we email you to ask for proof of purchase. Once that checks out, your report goes live with your first name and state.
        </p>
      </section>
    );
  }

  const err = (k: string) => bad.includes(k);
  const ring = (k: string) => (err(k) ? ' border-[var(--heads-up)]' : '');

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {/* Honeypot: verborgen voor mensen, bots vullen hem in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <label className={labelCls}>
        Which e-bike do you own?
        <select className={field + ring('bike')} value={bike} onChange={(e) => setBike(e.target.value)} aria-invalid={err('bike') || undefined}>
          <option value="">Choose your bike</option>
          {bikes.map((b) => <option key={b.slug} value={b.slug}>{b.label}</option>)}
          <option value={NOT_LISTED}>Not in the list</option>
        </select>
      </label>
      {bike === NOT_LISTED && (
        <label className={labelCls}>
          Brand and model
          <input name="bikeText" className={field + ring('bike')} maxLength={120} placeholder="For example: Lectric XP 3.0" />
        </label>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelCls}>
          When did you buy it?
          <input name="purchasedMonth" type="month" className={field + ring('purchasedMonth')} aria-invalid={err('purchasedMonth') || undefined} />
        </label>
        <label className={labelCls}>
          <span>Your weight with what you carry <span className={hint}>(lb)</span></span>
          <input name="riderWeightLb" type="number" inputMode="numeric" min={LIMITS.weightMin} max={LIMITS.weightMax} className={field + ring('riderWeightLb')} aria-invalid={err('riderWeightLb') || undefined} />
        </label>
        <label className={labelCls}>
          <span>Miles you really get on a full charge</span>
          <input name="rangeMi" type="number" inputMode="decimal" step="0.5" min={LIMITS.rangeMin} max={LIMITS.rangeMax} className={field + ring('rangeMi')} aria-invalid={err('rangeMi') || undefined} />
        </label>
        <label className={labelCls}>
          Where you ride
          <select name="terrain" defaultValue="" className={field + ring('terrain')} aria-invalid={err('terrain') || undefined}>
            <option value="" disabled>Choose one</option>
            {TERRAIN.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
        <label className={labelCls}>
          Assist you use most
          <select name="assist" defaultValue="" className={field + ring('assist')} aria-invalid={err('assist') || undefined}>
            <option value="" disabled>Choose one</option>
            {ASSIST.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-[15px] font-semibold">Would you buy it again?</legend>
          <div className="flex min-h-12 flex-wrap items-center gap-4">
            {BUY_AGAIN.map((o) => (
              <label key={o.id} className="flex items-center gap-2 text-base">
                <input type="radio" name="buyAgain" value={o.id} className="h-5 w-5 accent-[var(--asphalt)]" /> {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <label className={labelCls}>
        <span>Did anything break or go wrong? <span className={hint}>(optional)</span></span>
        <textarea name="problems" rows={3} maxLength={LIMITS.problemsMax} className={field + ' py-2'} />
      </label>
      <label className={labelCls}>
        What should the next buyer know?
        <textarea name="advice" rows={4} maxLength={LIMITS.adviceMax} className={field + ' py-2' + ring('advice')} aria-invalid={err('advice') || undefined} />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelCls}>
          <span>First name or nickname <span className={hint}>(shown with your report)</span></span>
          <input name="publicName" maxLength={LIMITS.nameMax} autoComplete="given-name" className={field + ring('publicName')} aria-invalid={err('publicName') || undefined} />
        </label>
        <label className={labelCls}>
          Your state
          <select name="state" defaultValue="" className={field + ring('state')} aria-invalid={err('state') || undefined}>
            <option value="" disabled>Choose a state</option>
            {states.map((s) => <option key={s.abbr} value={s.abbr}>{s.name}</option>)}
          </select>
        </label>
      </div>
      <label className={labelCls}>
        <span>Email <span className={hint}>(to check your purchase, never published)</span></span>
        <input name="email" type="email" autoComplete="email" className={field + ring('email')} aria-invalid={err('email') || undefined} />
      </label>

      <label className="flex items-start gap-3 text-[15px] leading-relaxed">
        <input type="checkbox" name="consent" className="harkuhh-checkbox mt-1" />
        <span>I own this bike, and BestBikeForMe may publish this report with my first name and state.</span>
      </label>
      {/* Los vinkje, standaard uit: zonder dit vinkje sturen we alleen de mail over het aankoopbewijs. */}
      <label className="flex items-start gap-3 text-[15px] leading-relaxed">
        <input type="checkbox" name="notifyResults" className="harkuhh-checkbox mt-1" />
        <span>
          Email me the results when they are published, plus Owner Notes: one short email a month with what owners report.{' '}
          <span className={hint}>Optional. Unsubscribe with one click.</span>
        </span>
      </label>

      <div aria-live="polite" className="text-[15px] font-semibold text-[var(--heads-up)]">
        {status === 'invalid' && (
          <ul className="list-disc pl-5">
            {bad.map((k) => <li key={k}>{FIELD_MSG[k] ?? 'Check this field.'}</li>)}
          </ul>
        )}
        {status === 'not_ready' && 'Owner Reports are not switched on yet on our side. Please try again in a few days.'}
        {status === 'error' && 'Something went wrong. Please try again in a minute.'}
      </div>

      <button type="submit" disabled={status === 'sending'} className="cta-primary inline-flex min-h-14 items-center self-start rounded-full bg-[var(--cta)] px-7 text-[17px] font-bold text-[var(--cta-ink)] disabled:opacity-50">
        <AsyncLabel busy={busy} busyText="Sending...">Send my report</AsyncLabel>
      </button>
    </form>
  );
}
