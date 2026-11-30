'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useRide } from '@/lib/ride-context';
import { BUDGETS, USES, type BudgetId, type UseId } from '@/lib/ride';
import { trackFitCheckAnswered, trackFitCheckStarted } from '@/lib/analytics';
import RouteProgress from './RouteProgress';
import { Icon } from '@/components/Icon';
import { haptic } from '@/lib/haptics';

const STEP_KEYS = ['budget', 'use', 'you'] as const;
type StepKey = (typeof STEP_KEYS)[number];

const optionClass = (on: boolean) =>
  `option flex min-h-16 flex-col items-start gap-1 rounded-[14px] border-2 border-[var(--asphalt)] px-5 py-4 text-left ${
    on ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] text-[var(--foreground)]'
  }`;

type Props = { initialStep?: string; initialBudget?: string };

/** Waits until the saved ride is read, so the flow can start from it. */
export default function FitCheckClient(props: Props) {
  const { ready } = useRide();
  if (!ready) {
    return (
      <div className="mx-auto flex max-w-[980px] flex-col gap-8 px-4 py-8 sm:px-8">
        <RouteProgress step={0} />
        <p className="text-[var(--muted)]">Loading the Fit Check...</p>
      </div>
    );
  }
  return <FitCheckFlow {...props} />;
}

function FitCheckFlow({ initialStep, initialBudget }: Props) {
  const router = useRouter();
  const { ride, setRide } = useRide();
  const fromHome = BUDGETS.some((b) => b.id === initialBudget);
  const asked = STEP_KEYS.indexOf(initialStep as StepKey);
  const [step, setStepRaw] = useState(asked >= 0 ? asked : fromHome ? 1 : 0);
  // Richting voor de entree: vooruit schuift in van rechts (rijden), terug van links.
  const [dir, setDir] = useState<'fwd' | 'back' | null>(null);
  const setStep = (next: number) => {
    setDir(next > step ? 'fwd' : 'back');
    setStepRaw(next);
  };
  const [weightError, setWeightError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const weightInput = useRef<HTMLInputElement>(null);
  const [unitMetric, setUnitMetric] = useState(false);
  const [ft, setFt] = useState(ride.heightIn ? String(Math.floor(ride.heightIn / 12)) : '5');
  const [inch, setInch] = useState(ride.heightIn ? String(ride.heightIn % 12) : '9');
  const [cm, setCm] = useState(ride.heightIn ? String(Math.round(ride.heightIn * 2.54)) : '175');
  const [weight, setWeight] = useState(ride.weightLb ? String(ride.weightLb) : '');
  const started = useRef(false);

  // Record the start once, and take the budget picked on the home page.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (fromHome) {
      setRide({ budget: initialBudget as BudgetId });
      trackFitCheckAnswered({ step: 'budget', value: initialBudget as string });
    }
    trackFitCheckStarted({ entry: fromHome ? 'home_budget' : initialStep ? `edit_${initialStep}` : 'direct' });
  }, [fromHome, initialBudget, initialStep, setRide]);

  const pickBudget = (id: BudgetId, e?: React.MouseEvent) => {
    haptic('tap', e);
    setRide({ budget: id });
    trackFitCheckAnswered({ step: 'budget', value: id });
    setStep(1);
  };
  const pickUse = (id: UseId, e?: React.MouseEvent) => {
    haptic('tap', e);
    setRide({ use: id });
    trackFitCheckAnswered({ step: 'use', value: id });
    setStep(2);
  };

  const heightIn = unitMetric ? Math.round(Number(cm) / 2.54) : Number(ft) * 12 + Number(inch);
  const w = Number(weight);
  const weightLb = unitMetric ? Math.round(w * 2.2046) : w;
  const weightOk = weightLb >= 60 && weightLb <= 600;
  const need = weightOk ? Math.round(weightLb * 1.1) : null;

  // Valideren bij submit, nooit tijdens het typen. Fout: veld schudt, krijgt focus, melding ernaast.
  // e: de klik; bij Enter { detail: 0 }, zodat toetsenbordinvoer nooit tikt.
  const finish = (e?: { detail?: number }) => {
    if (!weightOk) {
      haptic('error', e);
      setWeightError(unitMetric ? 'Enter a weight between 27 and 272 kg, for example 95.' : 'Enter a weight between 60 and 600 lbs, for example 210.');
      setShaking(true);
      weightInput.current?.focus();
      return;
    }
    // Je 3 fietsen: het hoogtepunt van de Fit Check (peak-end), dus een succes-tik.
    haptic('success', e);
    try { sessionStorage.setItem('bbfm-ride-to-results', '1'); } catch {}
    setRide({ heightIn, weightLb });
    trackFitCheckAnswered({ step: 'you', value: weightLb });
    router.push('/fit-check/results');
  };

  return (
    <div className="mx-auto flex max-w-[980px] flex-col gap-8 px-4 py-8 sm:px-8">
      <RouteProgress step={step} />

      <div key={step} className={dir === 'fwd' ? 'step-in' : dir === 'back' ? 'step-in-back' : undefined}>
      {step === 0 && (
        <section className="flex flex-col gap-5" aria-labelledby="q-budget">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Question 1 of 3</span>
          <h1 id="q-budget" className="font-display text-[clamp(48px,6vw,84px)]">What&apos;s your budget?</h1>
          <p className="max-w-[620px] text-[17px] leading-relaxed">We show the best bikes inside it. A cheap bike that fails a safety check never gets the top spot.</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BUDGETS.map((b) => (
              <button key={b.id} type="button" aria-pressed={ride.budget === b.id} onClick={(e) => pickBudget(b.id, e)} className={optionClass(ride.budget === b.id)}>
                <span className="text-lg font-bold">{b.label}</span>
                <span className="text-sm opacity-80">{b.hint}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="flex flex-col gap-5" aria-labelledby="q-use">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Question 2 of 3</span>
          <h1 id="q-use" className="font-display text-[clamp(48px,6vw,84px)]">What&apos;s it mostly for?</h1>
          <p className="max-w-[620px] text-[17px] leading-relaxed">Pick the one you&apos;ll do most.</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {USES.map((u) => (
              <button key={u.id} type="button" aria-pressed={ride.use === u.id} onClick={(e) => pickUse(u.id, e)} className={optionClass(ride.use === u.id)}>
                <span className="text-lg font-bold">{u.label}</span>
                <span className="text-sm opacity-80">{u.hint}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(0)} className="min-h-11 self-start text-[15px] font-semibold text-[var(--muted)] hover:text-[var(--foreground)]">
            Back to budget
          </button>
        </section>
      )}

      {step === 2 && (
        <section className="flex flex-col gap-5" aria-labelledby="q-you">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Question 3 of 3</span>
          <h1 id="q-you" className="font-display text-[clamp(48px,6vw,84px)]">About you</h1>
          <p className="max-w-[620px] text-[17px] leading-relaxed">Height decides the frame size. Weight decides whether the bike can carry you safely. This stays in your browser.</p>
          <div className="grid gap-4 md:grid-cols-2">
            <fieldset className="flex flex-col gap-3 rounded-[16px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-5">
              <legend className="px-1 text-[17px] font-bold">Your height</legend>
              {unitMetric ? (
                <label className="flex flex-col gap-1.5 text-[13px] text-[var(--muted)]">
                  Centimeters
                  <input type="number" inputMode="numeric" min={120} max={220} value={cm} onChange={(e) => setCm(e.target.value)} className="min-h-[52px] w-40 rounded-[10px] border-2 border-[var(--border)] bg-[var(--background)] px-3 text-lg text-[var(--foreground)]" />
                </label>
              ) : (
                <div className="flex gap-3">
                  <label className="flex flex-1 flex-col gap-1.5 text-[13px] text-[var(--muted)]">
                    Feet
                    <select value={ft} onChange={(e) => setFt(e.target.value)} className="min-h-[52px] rounded-[10px] border-2 border-[var(--border)] bg-[var(--background)] px-3 text-lg text-[var(--foreground)]">
                      {[4, 5, 6].map((f) => <option key={f} value={f}>{f} ft</option>)}
                    </select>
                  </label>
                  <label className="flex flex-1 flex-col gap-1.5 text-[13px] text-[var(--muted)]">
                    Inches
                    <select value={inch} onChange={(e) => setInch(e.target.value)} className="min-h-[52px] rounded-[10px] border-2 border-[var(--border)] bg-[var(--background)] px-3 text-lg text-[var(--foreground)]">
                      {Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{i} in</option>)}
                    </select>
                  </label>
                </div>
              )}
              <button type="button" onClick={() => {
                  setUnitMetric((m) => !m);
                  setWeightError(null);
                }} className="min-h-11 self-start text-sm text-[var(--muted)] underline">
                {unitMetric ? 'Use feet and pounds' : 'Use cm and kg'}
              </button>
            </fieldset>

            <div className="flex flex-col gap-3 rounded-[16px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-5">
              <label htmlFor="fc-weight" className="text-[17px] font-bold">Your weight, plus what you carry</label>
              <div className={`flex items-center gap-2.5 ${shaking ? 'shake' : ''}`} onAnimationEnd={() => setShaking(false)}>
                <input
                  id="fc-weight"
                  ref={weightInput}
                  aria-invalid={weightError ? true : undefined}
                  aria-describedby={weightError ? 'fc-weight-error' : undefined}
                  type="number"
                  inputMode="numeric"
                  placeholder={unitMetric ? '95' : '210'}
                  value={weight}
                  onChange={(e) => {
                    setWeight(e.target.value);
                    if (weightError) setWeightError(null);
                  }}
                  onKeyDown={(e) => { if (e.key === 'Enter') finish({ detail: 0 }); }}
                  className={`min-h-[52px] w-36 rounded-[10px] border-2 bg-[var(--background)] px-3.5 text-xl text-[var(--foreground)] ${weightError ? 'border-[var(--heads-up)]' : 'border-[var(--border)]'}`}
                />
                <span className="text-lg font-semibold">{unitMetric ? 'kg' : 'lbs'}</span>
              </div>
              {weightError && (
                <span id="fc-weight-error" role="alert" className="text-[15px] font-bold text-[var(--heads-up)]">
                  {weightError}
                </span>
              )}
              <span className="text-sm leading-relaxed text-[var(--muted)]">Include a backpack, groceries or a child seat. We add a 10% safety margin.</span>
              <span aria-live="polite" className={need ? 'text-base font-bold text-[var(--highway)]' : 'text-[15px] text-[var(--muted)]'}>
                {need ? `You need a bike rated for at least ${need} lbs.` : 'Enter your weight to see the payload you need.'}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={(e) => finish(e)}
              disabled={!weight}
              className="cta-primary inline-flex min-h-14 items-center gap-2.5 rounded-full bg-[var(--cta)] px-7 text-[17px] font-bold text-[var(--cta-ink)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Show my 3 bikes
              <Icon name="arrow-right" />
            </button>
            <button type="button" onClick={() => setStep(1)} className="min-h-11 text-[15px] font-semibold text-[var(--muted)] hover:text-[var(--foreground)]">
              Back
            </button>
          </div>
        </section>
      )}

      </div>

      <p className="text-sm text-[var(--muted)]">No account and no email needed to see your bikes. Commissions never change the order.</p>
    </div>
  );
}
