'use client';

/* Interactieve demo's voor /brand. Zelfde klassen en componenten als de site. */
import { useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import RouteProgress from '@/components/fitcheck/RouteProgress';
import RollingNumber from '@/components/RollingNumber';
import AsyncLabel from '@/components/AsyncLabel';
import UndoToast from '@/components/UndoToast';
import ActionToast from '@/components/ActionToast';
import { useDelayedPending } from '@/lib/use-delayed-pending';
import { haptic, hapticsSupport } from '@/lib/haptics';
import CheckIcon from '@/components/fitcheck/CheckIcon';

const secondary =
  'press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-5 text-[15px] font-semibold hover:bg-[var(--asphalt)] hover:text-[var(--on-asphalt)]';

export function PillsDemo() {
  const budgets = ['Under $1,000', '$1,000 to $1,500', '$1,500 to $2,500'];
  const [picked, setPicked] = useState(budgets[1]);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2.5">
        <button type="button" className="cta-primary inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--cta)] px-6 font-bold text-[var(--cta-ink)]">
          Show my 3 bikes <Icon name="arrow-right" />
        </button>
        <button type="button" className={secondary}>Full profile</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {budgets.map((b) => (
          <button
            key={b}
            type="button"
            aria-pressed={picked === b}
            onClick={() => setPicked(b)}
            className={`press min-h-10 rounded-full border-2 border-[var(--asphalt)] px-3.5 text-sm font-semibold ${
              picked === b ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)]'
            }`}
          >
            {b}
          </button>
        ))}
      </div>
    </div>
  );
}

export function OptionDemo() {
  const opts = [
    { id: 'commute', label: 'Getting to work', hint: 'Daily, rain or shine' },
    { id: 'weekend', label: 'Weekend rides', hint: 'For the joy of it' },
  ];
  const [on, setOn] = useState<string | null>(null);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={on === o.id}
          onClick={() => setOn(on === o.id ? null : o.id)}
          className={`option flex min-h-16 flex-col items-start gap-1 rounded-[14px] border-2 border-[var(--asphalt)] px-5 py-4 text-left ${
            on === o.id ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] text-[var(--foreground)]'
          }`}
        >
          <span className="text-lg font-bold">{o.label}</span>
          <span className="text-sm opacity-80">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}

export function RouteDemo() {
  const [step, setStep] = useState(1);
  return (
    <div className="flex flex-col gap-3">
      <RouteProgress step={step} />
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2, 3].map((s) => (
          <button key={s} type="button" aria-pressed={step === s} onClick={() => setStep(s)} className={`press min-h-10 rounded-full border-2 border-[var(--asphalt)] px-3.5 text-sm font-semibold ${step === s ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)]'}`}>
            {s === 3 ? 'Finish' : `Stop ${s + 1}`}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Zelfde opmaak als SaveButton, maar met lokale state, zodat de demo je echte lijst niet aanraakt. */
export function SaveDemo() {
  const [saved, setSaved] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => setSaved((s) => !s)}
      className={`press inline-flex min-h-12 items-center gap-2 self-start rounded-full border-2 border-[var(--asphalt)] px-5 text-[15px] font-semibold ${
        saved ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] text-[var(--foreground)] hover:bg-[var(--surface)]'
      }`}
    >
      <span className="icon-swap" data-on={saved || undefined}>
        <Icon name="bookmark" size={18} className="swap-off" />
        <Icon name="bookmark" size={18} className="swap-on" fill="currentColor" />
      </span>
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}

export function ExpanderDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-[14px] bg-[var(--surface)] px-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-12 w-full items-center justify-between text-left font-semibold">
        Filters
        <Icon name="chevron-down" size={18} className="chevron" />
      </button>
      <div className="expander" data-open={open || undefined} inert={!open}>
        <div>
          <div className="flex flex-col gap-2 pb-4 text-[15px]">
            {['Step-through', 'Throttle', 'Removable battery'].map((m) => (
              <label key={m} className="flex min-h-11 items-center gap-2.5">
                <input type="checkbox" className="harkuhh-checkbox" defaultChecked={m === 'Throttle'} />
                {m}
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FormDemo() {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const submit = () => {
    const n = Number(value);
    if (!value || !Number.isFinite(n) || n < 60 || n > 600) {
      setError('Enter a weight between 60 and 600 lbs, for example 210.');
      setShaking(true);
      ref.current?.focus();
      return;
    }
    setError(null);
  };
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="brand-weight" className="text-[17px] font-bold">Your weight, plus what you carry</label>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className={shaking ? 'shake' : ''} onAnimationEnd={() => setShaking(false)}>
          <input
            ref={ref}
            id="brand-weight"
            inputMode="numeric"
            value={value}
            placeholder="Try 30, then 210"
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'brand-weight-error' : undefined}
            className={`min-h-[52px] w-44 rounded-[10px] border-2 bg-[var(--background)] px-3.5 text-lg ${error ? 'border-[var(--heads-up)]' : 'border-[var(--border)]'}`}
          />
        </div>
        <button type="button" onClick={submit} className="cta-primary inline-flex min-h-12 items-center rounded-full bg-[var(--cta)] px-5 font-bold text-[var(--cta-ink)]">
          Continue
        </button>
      </div>
      {error && (
        <span id="brand-weight-error" role="alert" className="text-[15px] font-bold text-[var(--heads-up)]">
          {error}
        </span>
      )}
    </div>
  );
}

export function RollDemo() {
  const [n, setN] = useState(98);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <p className="font-display text-[48px]" aria-live="polite">
        <RollingNumber value={n} /> <span className="text-[22px]">bikes</span>
      </p>
      <div className="flex gap-2">
        {[-1, 1, 27].map((d) => (
          <button key={d} type="button" onClick={() => setN((x) => Math.max(0, x + d))} className="press min-h-10 rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-3.5 text-sm font-bold tabular-nums">
            {d > 0 ? `+${d}` : d}
          </button>
        ))}
      </div>
    </div>
  );
}

export function EntranceDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={() => setRun((r) => r + 1)} className={`${secondary} self-start`}>
        <Icon name="reset" size={18} /> Replay
      </button>
      <div key={run} className="flex flex-col gap-2">
        <span className="arrive font-display text-[36px]">3 bikes that fit your ride</span>
        <div className="stagger flex flex-col gap-2" style={{ '--stagger-gap': 'var(--stagger-few)' } as React.CSSProperties}>
          {['#1 Best fit for you', '#2 Good fit', '#3 Check before you buy'].map((x, i) => (
            <span key={x} className={`rounded-[12px] border-2 border-[var(--asphalt)] px-4 py-3 font-semibold ${i === 0 ? 'bg-[var(--foreground)] text-[var(--background)]' : 'bg-[var(--card-bg)]'}`}>
              {x}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CompareBarDemo() {
  const [show, setShow] = useState(false);
  const [count, setCount] = useState(1);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <button type="button" onClick={() => setShow((s) => !s)} className={secondary}>{show ? 'Hide bar' : 'Show bar'}</button>
        <button type="button" onClick={() => setCount((c) => Math.min(3, c + 1))} className={secondary}>Add bike</button>
      </div>
      <div className="relative h-24">
        {show && (
          <div className="toast-in absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] p-4 shadow-2xl">
            <span className="text-sm font-bold">
              <RollingNumber value={count} /> {count === 1 ? 'bike' : 'bikes'}
            </span>
            <span className="cta-primary rounded-full bg-[var(--cta)] px-5 py-2.5 text-sm font-bold text-[var(--cta-ink)]">Compare</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 8.5 Haptics, async en undo ── */

export function HapticsDemo() {
  const [support, setSupport] = useState<'vibrate' | 'ios-switch' | 'none' | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const fire = (kind: 'tap' | 'success' | 'error', e: React.MouseEvent) => {
    haptic(kind, e);
    setSupport(hapticsSupport());
    setLast(e.detail === 0 ? `${kind}: silent (keyboard)` : kind);
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {(['tap', 'success', 'error'] as const).map((k) => (
          <button key={k} type="button" onClick={(e) => fire(k, e)} className={secondary}>
            {k === 'tap' ? 'Tap (answer, save)' : k === 'success' ? 'Success (your 3 bikes)' : 'Error (failed submit)'}
          </button>
        ))}
      </div>
      <p className="text-[14px] text-[var(--muted)]" aria-live="polite">
        {support === null
          ? 'Try it on a phone. With Enter or Space it stays silent.'
          : `Last: ${last}. This device: ${support === 'vibrate' ? 'Vibration API' : support === 'ios-switch' ? 'iOS switch haptic' : 'no haptics (no-op)'}.`}
      </p>
    </div>
  );
}

export function AsyncDemo() {
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const busy = useDelayedPending(pending);
  const run = (ms: number) => {
    setDone(null);
    setPending(true);
    window.setTimeout(() => {
      setPending(false);
      setDone(ms < 300 ? `Answered in ${ms} ms: no spinner at all.` : `Answered in ${ms} ms: spinner after 300 ms, held at least 500 ms.`);
    }, ms);
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={pending} onClick={() => run(200)} className="cta-primary inline-flex min-h-12 items-center rounded-full bg-[var(--cta)] px-5 font-bold text-[var(--cta-ink)] disabled:opacity-60">
          <AsyncLabel busy={busy} busyText="Turning on...">Fast (200 ms)</AsyncLabel>
        </button>
        <button type="button" disabled={pending} onClick={() => run(1400)} className={`${secondary} disabled:opacity-60`}>
          <AsyncLabel busy={busy} busyText="Turning on...">Slow (1.4 s)</AsyncLabel>
        </button>
      </div>
      <p className="text-[14px] text-[var(--muted)]" aria-live="polite">{done ?? 'The button disables at once. Width never changes.'}</p>
    </div>
  );
}

export function UndoDemo() {
  const [items, setItems] = useState(['ENGWE LE20', 'ENGWE EP-2 Pro', 'ENGWE L20']);
  const [undo, setUndo] = useState<{ id: number; name: string; index: number } | null>(null);
  return (
    <div className="flex flex-col gap-2">
      {items.map((name, i) => (
        <div key={name} className="flex items-center justify-between gap-3 rounded-[12px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] py-1.5 pl-4 pr-1.5">
          <span className="font-semibold">{name}</span>
          <button
            type="button"
            onClick={() => {
              setItems((xs) => xs.filter((x) => x !== name));
              setUndo({ id: Date.now(), name, index: i });
            }}
            className="press inline-flex min-h-10 items-center rounded-full border-2 border-[var(--asphalt)] px-4 text-sm font-semibold hover:bg-[var(--surface)]"
          >
            Remove
          </button>
        </div>
      ))}
      {items.length === 0 && <p className="text-[15px] text-[var(--muted)]">All removed. Use Undo, or reload.</p>}
      {undo && (
        <UndoToast
          key={undo.id}
          id={undo.id}
          message={`Removed ${undo.name}.`}
          onUndo={() => setItems((xs) => { const n = [...xs]; n.splice(undo.index, 0, undo.name); return n; })}
          onDone={() => setUndo(null)}
        />
      )}
    </div>
  );
}

/** Save toast: zelfde ActionToast als SaveToast, maar met lokale state (raakt je echte lijst niet). */
export function SaveToastDemo() {
  const [saved, setSaved] = useState(false);
  const [count, setCount] = useState(2);
  const [toast, setToast] = useState<{ id: number; saved: boolean } | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        aria-pressed={saved}
        title={saved ? 'In your saved bikes. Click to remove.' : 'Save to your saved bikes'}
        onClick={(e) => {
          haptic('tap', e);
          const next = !saved;
          setSaved(next);
          setCount((c) => c + (next ? 1 : -1));
          setToast({ id: Date.now(), saved: next });
        }}
        className={`press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] px-5 text-[15px] font-semibold ${
          saved ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] text-[var(--foreground)] hover:bg-[var(--surface)]'
        }`}
      >
        <span className="icon-swap" data-on={saved || undefined}>
          <Icon name="bookmark" size={18} className="swap-off" />
          <Icon name="bookmark" size={18} className="swap-on" fill="currentColor" />
        </span>
        {saved ? 'Saved' : 'Save'}
      </button>
      {/* Saved count zoals in de telefoonheader (op asfalt). */}
      <span className="inline-flex items-center rounded-full bg-[var(--asphalt)] p-1.5">
        <span
          aria-label={`Saved bikes: ${count}`}
          className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-[var(--asphalt-raised)] px-3 text-[15px] font-bold text-[var(--on-asphalt)]"
        >
          <Icon name="bookmark" size={18} fill={count ? 'currentColor' : 'none'} />
          {count > 0 && <RollingNumber value={count} />}
        </span>
      </span>
      {toast && (
        <ActionToast
          key={toast.id}
          id={toast.id}
          message={toast.saved ? 'Saved.' : 'Removed from saved bikes.'}
          action={
            toast.saved
              ? { href: '/brand#blocks', label: `View saved bikes (${count})`, icon: 'bookmark' }
              : { onClick: () => { setSaved(true); setCount((c) => c + 1); }, label: 'Undo', icon: 'undo' }
          }
          onDone={() => setToast(null)}
        />
      )}
    </div>
  );
}

/** Zelfde opmaak als CompareButton, met lokale state. */
export function CompareToggleDemo() {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={(e) => { haptic('tap', e); setOn((x) => !x); }}
      className={`press inline-flex min-h-12 items-center gap-2 self-start rounded-full border-2 border-[var(--asphalt)] px-5 text-[15px] font-semibold ${on ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] hover:bg-[var(--surface)]'}`}
    >
      <span className="icon-swap" data-on={on || undefined}>
        <Icon name="plus" size={16} className="swap-off" />
        <Icon name="check" size={16} className="swap-on" />
      </span>
      {on ? 'In compare' : 'Compare'}
    </button>
  );
}
/* Ranked row (resultaten #4+): zelfde opbouw als RankedRow, met demo-knoppen die niets opslaan. */
export function RankedRowDemo() {
  const [saved, setSaved] = useState(false);
  const [inCompare, setInCompare] = useState(false);
  const pill = 'press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] px-4 text-[15px] font-semibold';
  return (
    <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-x-3 gap-y-2.5 rounded-[14px] border-2 border-[var(--border)] bg-[var(--card-bg)] p-3 sm:gap-x-4 sm:p-4">
      <span className="font-display w-9 pt-0.5 text-[26px] leading-none sm:row-span-3 sm:w-12 sm:text-[32px]">#4</span>
      <span className="h-[60px] w-[80px] rounded-[10px] bg-[var(--surface)] sm:row-span-3 sm:h-[84px] sm:w-[120px]" aria-hidden="true" />
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Brand</span>
          <p className="font-display text-[24px] leading-tight">Model name</p>
        </div>
        <span className="font-display text-[24px]">$1,499</span>
      </div>
      <ul className="col-span-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] sm:col-span-1 sm:col-start-3">
        <li className="flex items-start gap-1.5"><CheckIcon status="ok" size={16} /><span><strong>Payload</strong> 300 lb</span></li>
        <li className="flex items-start gap-1.5"><CheckIcon status="unknown" size={16} /><span><strong>Battery</strong> not verified</span></li>
        <li className="text-[var(--muted)]">Real range about 40 mi</li>
      </ul>
      <div className="col-span-3 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-3">
        <button type="button" aria-pressed={saved} onClick={(e) => { haptic('tap', e); setSaved((x) => !x); }} className={`${pill} ${saved ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] hover:bg-[var(--surface)]'}`}>
          <Icon name="bookmark" size={18} fill={saved ? 'currentColor' : 'none'} />
          {saved ? 'Saved' : 'Save'}
        </button>
        <button type="button" aria-pressed={inCompare} onClick={(e) => { haptic('tap', e); setInCompare((x) => !x); }} className={`${pill} ${inCompare ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : 'bg-[var(--card-bg)] hover:bg-[var(--surface)]'}`}>
          <Icon name={inCompare ? 'check' : 'plus'} size={16} />
          {inCompare ? 'In compare' : 'Compare'}
        </button>
        <span className="link-signal inline-flex min-h-12 items-center px-1 text-[15px] font-semibold">Full profile</span>
      </div>
    </div>
  );
}

/* Attention: dezelfde mini-view twee keer. Links geel overal (zo was het), rechts alleen de CTA.
   "Squint test" blurt beide, zodat je ziet waar het oog als eerste landt (DESIGN.md 4A.4). */
function MiniView({ loud }: { loud: boolean }) {
  return (
    <div className="flex overflow-hidden rounded-[14px] border-2 border-[var(--asphalt)] bg-[var(--background)] text-[#1D2125] dark:text-[var(--foreground)]">
      <div className="flex w-[30%] min-w-[84px] flex-col gap-1.5 bg-[var(--asphalt)] p-2.5 text-[11px] text-[var(--on-asphalt)]">
        <span className={`rounded-full px-2 py-1 font-bold ${loud ? 'bg-[var(--signal)] text-[#1D2125]' : 'bg-[var(--asphalt-hover)]'}`}>Browse</span>
        <span className="px-2 py-1">Compare</span>
        <span className={`font-display mt-1 text-[14px] ${loud ? 'text-[var(--signal)]' : ''}`}>Your ride</span>
        <span className="rounded-[6px] bg-[var(--asphalt-raised)] px-2 py-1"><b className={loud ? 'text-[var(--signal)]' : ''}>$1,500</b></span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3">
        <div className="flex gap-2">
          <span className={`h-14 w-16 flex-none rounded-[8px] ${loud ? 'bg-[var(--signal)]' : 'bg-[var(--surface)]'}`} />
          <div className="flex flex-col gap-1">
            <span className="font-display text-[16px] text-[var(--foreground)]">C29-K</span>
            <span className={`self-start rounded-full px-2 py-0.5 text-[10px] font-bold ${loud ? 'bg-[var(--asphalt)] text-[var(--signal)]' : 'bg-[var(--foreground)] text-[var(--background)]'}`}>Best fit</span>
          </div>
        </div>
        <span className="h-1.5 w-[90%] rounded-full bg-[var(--surface)]" />
        <span className="h-1.5 w-[70%] rounded-full bg-[var(--surface)]" />
        <div className="mt-1 flex gap-1.5">
          <span className="rounded-full border-2 border-[#1D2125] bg-[var(--cta)] px-2.5 py-1 text-[11px] font-bold text-[#1D2125]">Check price</span>
          <span className="rounded-full border-2 border-[var(--foreground)] px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground)]">Save</span>
        </div>
      </div>
    </div>
  );
}

export function AttentionDemo() {
  const [blur, setBlur] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <button type="button" aria-pressed={blur} onClick={() => setBlur((b) => !b)} className={`${secondary} self-start ${blur ? '!bg-[var(--asphalt)] !text-[var(--on-asphalt)]' : ''}`}>
        <Icon name="search" size={18} /> {blur ? 'Stop squinting' : 'Squint test'}
      </button>
      <div className="grid gap-4 md:grid-cols-2">
        {[false, true].map((good) => (
          <figure key={String(good)} className="flex flex-col gap-2.5">
            <div style={{ filter: blur ? 'blur(6px)' : undefined }}>
              <MiniView loud={!good} />
            </div>
            <figcaption className="flex items-start gap-2 text-[15px]">
              <CheckIcon status={good ? 'ok' : 'warn'} size={18} />
              <span>
                <strong>{good ? 'Do.' : "Don't."}</strong>{' '}
                {good
                  ? 'Only the CTA is yellow. Active, values and the #1 badge use asphalt and weight. Blurred, the CTA is the first thing you see.'
                  : 'Yellow nav item, heading, values, plate and badge. Blurred, the eye lands on the rail and the plate, not on Check price.'}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
