import type { Metadata } from 'next';
import Wordmark, { SignMark } from '@/components/shell/Wordmark';
import { Icon, ICON_NAMES, RouteBike } from '@/components/Icon';
import CheckIcon from '@/components/fitcheck/CheckIcon';
import Ticker from '@/components/Ticker';
import {
  PillsDemo,
  OptionDemo,
  RouteDemo,
  SaveDemo,
  ExpanderDemo,
  FormDemo,
  RollDemo,
  EntranceDemo,
  CompareBarDemo,
  HapticsDemo,
  AsyncDemo,
  UndoDemo,
  SaveToastDemo,
  CompareToggleDemo,
  RankedRowDemo,
  AttentionDemo,
} from './BrandDemos';

// Interne stijlgids: nooit indexeren, staat niet in sitemap.ts. Bron: harkuhh/DESIGN.md.
export const metadata: Metadata = {
  title: 'Brand guidelines',
  description: 'Internal living style guide for BestBikeForMe: Asphalt and Signal.',
  robots: { index: false, follow: false },
};

const COLORS: { name: string; hex: string; token: string; role: string; dark?: boolean }[] = [
  { name: 'Concrete', hex: '#EFEEEA', token: '--concrete', role: 'Page ground' },
  { name: 'Lane white', hex: '#FFFFFF', token: '--card-bg', role: 'Cards' },
  { name: 'Steel', hex: '#DDE1E4', token: '--steel', role: 'Surfaces, inputs' },
  { name: 'Asphalt', hex: '#1D2125', token: '--asphalt', role: 'Text, rail, level-2 emphasis', dark: true },
  { name: 'Center line', hex: '#FFC20E', token: '--cta', role: 'The one CTA per view, only' },
  { name: 'Highway green', hex: '#0B6E4F', token: '--highway', role: 'Checked, only', dark: true },
  { name: 'Signal orange', hex: '#C2410C', token: '--heads-up', role: 'Heads-up, only', dark: true },
  { name: 'Gravel', hex: '#5B636B', token: '--gravel', role: 'Muted text', dark: true },
];

const PAIRS: [string, string, string, string, string][] = [
  ['14:1', 'Asphalt on concrete', 'All text', '#EFEEEA', '#1D2125'],
  ['10:1', 'Asphalt on yellow', 'The CTA', '#FFC20E', '#1D2125'],
  ['10:1', 'Yellow on asphalt', 'Logo, road line only', '#1D2125', '#FFC20E'],
  ['5.3:1', 'Gravel on concrete', 'Muted text', '#EFEEEA', '#5B636B'],
  ['6.3:1', 'Green on white', 'Checked', '#FFFFFF', '#0B6E4F'],
  ['5.2:1', 'Orange on white', 'Heads-up', '#FFFFFF', '#C2410C'],
  ['1.4:1', 'Yellow on concrete', 'Never as text', '#EFEEEA', '#FFC20E'],
];

const MOTION_TOKENS: [string, string, string][] = [
  ['--ease-out', 'cubic-bezier(0.32, 0.72, 0, 1)', 'Enter, leave, answer input'],
  ['--ease-in-out', 'cubic-bezier(0.77, 0, 0.175, 1)', 'Move or resize on screen'],
  ['--dur-press', '150ms', 'Press, hover, color'],
  ['--lift', '-2px', 'The brand lift (pointer only)'],
  ['--dur-toast-in / out', '240 / 170ms', 'Compare bar, toast'],
  ['--dur-resize-in / out', '250 / 190ms', 'Expander, menu'],
  ['--dur-swap', '250ms', 'Icon swap'],
  ['--dur-step', '340ms', 'Fit Check question'],
  ['--dur-ride', '400ms', 'Bike rides to the next stop'],
  ['--dur-arrive', '350ms', 'Appears after an action'],
  ['--dur-roll', '340ms', 'Number roll'],
  ['--stagger-items / few / sections', '50 / 70 / 90ms', 'Lists / your 3 bikes / heading, copy, actions'],
  ['--press-scale', '0.97', 'Press, never below 0.95'],
  ['--dur-ticker', '38s, linear', 'Scenery loop'],
];

const NAV = [
  ['logo', 'Logo'],
  ['color', 'Color'],
  ['attention', 'Attention'],
  ['type', 'Type'],
  ['voice', 'Voice'],
  ['icons', 'Icons'],
  ['blocks', 'Blocks'],
  ['motion', 'Motion'],
  ['checklist', 'Checklist'],
];

const LADDER: [string, string, string][] = [
  ['1', 'Signal', 'Yellow sign pill with an asphalt border. The one next step. Only this lifts on hover.'],
  ['2', 'Solid', 'Ink fill. A strong second action, a selected choice, the #1 badge, the current page.'],
  ['3', 'Outline', '2 px border. Other actions: Save, Compare, Full profile, choices not yet picked.'],
  ['4', 'Text link', 'Asphalt text with a gravel underline. Links inside copy.'],
  ['5', 'Quiet', 'Gravel text on steel. Sources, hints, counts, steps still ahead.'],
];

const LADDER_SAMPLES = [
  <span key="1" className="cta-primary inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--cta)] px-5 font-bold text-[var(--cta-ink)]">Show my 3 bikes <Icon name="arrow-right" size={18} /></span>,
  <span key="2" className="inline-flex min-h-11 items-center rounded-full border-2 border-[var(--foreground)] bg-[var(--foreground)] px-5 font-bold text-[var(--background)]">Check price</span>,
  <span key="3" className="inline-flex min-h-11 items-center rounded-full border-2 border-[var(--foreground)] bg-[var(--card-bg)] px-5 font-semibold">Save</span>,
  <span key="4" className="link-signal font-semibold">Read the guide</span>,
  <span key="5" className="text-[13px] text-[var(--muted)]">From the brand&apos;s published specs</span>,
];

const SHAPES: [string, string][] = [
  ['Sign pill', 'something you do'],
  ['Card', 'content you read'],
  ['Circle', 'status: checks, steps, counts'],
  ['Diamond', 'the brand, logo only'],
  ['Road line', 'route, progress, range'],
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">{children}</span>;
}

function Section({ id, mile, title, intro, children }: { id: string; mile: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-[clamp(40px,4.5vw,56px)]">{title}</h2>
        <Eyebrow>{mile}</Eyebrow>
      </div>
      <p className="max-w-[720px] text-[17px] leading-relaxed">{intro}</p>
      {children}
    </section>
  );
}

function Spec({ title, recipe, children }: { title: string; recipe: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-[18px] bg-[var(--card-bg)] p-6">
      <div className="flex flex-col gap-1">
        <h3 className="text-[17px] font-bold">{title}</h3>
        <code className="text-[13px] leading-relaxed text-[var(--muted)]">{recipe}</code>
      </div>
      {children}
    </div>
  );
}

export default function BrandPage() {
  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-14 px-4 py-6 sm:px-8 sm:py-8">
      {/* Hero */}
      <section className="flex flex-col gap-6 rounded-[20px] bg-[var(--signal)] p-7 text-[var(--asphalt)] sm:p-10">
        <Eyebrow>Brand guide · Asphalt and Signal · November 2026</Eyebrow>
        <h1 className="font-display text-[clamp(52px,7vw,96px)]">
          Brand guidelines, <span className="rounded-[10px] bg-[var(--asphalt)] px-[0.12em] text-[var(--signal)]">live.</span>
        </h1>
        <p className="max-w-[640px] text-lg leading-relaxed">
          Every color, icon, block and motion the site uses, rendered with the real components. The written version is{' '}
          <code>harkuhh/DESIGN.md</code>. Change both in the same commit.
        </p>
        <nav aria-label="Sections" className="flex flex-wrap gap-2.5">
          {NAV.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="press inline-flex min-h-11 items-center rounded-full border-2 border-[var(--asphalt)] bg-white px-4 text-[15px] font-semibold text-[#1D2125] hover:bg-[#1D2125] hover:text-[#EFEEEA]"
            >
              {label}
            </a>
          ))}
        </nav>
      </section>

      <Section id="logo" mile="Mile 0 · Logo" title="Logo B: Road Sign" intro="A bike on a yellow diamond, the wordmark in caps on two lines. Clear space is the height of the B on every side. Below 96 px wide, use the sign on its own.">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex min-h-[180px] items-center justify-center rounded-[18px] bg-[var(--concrete)] p-6 text-[#1D2125] ring-2 ring-[var(--border)]">
            <Wordmark size="lg" />
          </div>
          <div className="flex min-h-[180px] items-center justify-center rounded-[18px] bg-[#1D2125] p-6 text-[#EFEEEA]">
            <Wordmark size="lg" />
          </div>
          <div className="flex min-h-[180px] items-center justify-center gap-6 rounded-[18px] bg-[var(--card-bg)] p-6">
            <SignMark size={64} />
            <SignMark size={32} />
            <SignMark size={16} />
          </div>
        </div>
        <p className="text-sm text-[var(--muted)]">Files: <code>brand/logo/</code> (full color, dark, mono for yellow, stacked, mark, favicon, avatar). Never stretch, slant, outline or recolor it.</p>
      </Section>

      <Section id="color" mile="Mile 1 · Color" title="Color" intro="The road itself. Yellow is reserved for the one CTA per view (and the short list under Attention). Green means checked, orange means heads-up, gray means unknown. Nothing else.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLORS.map((c) => (
            <div key={c.name} className="flex flex-col gap-1.5 rounded-[16px] bg-[var(--card-bg)] p-3">
              <span className="h-20 rounded-[12px] ring-1 ring-[var(--border)]" style={{ backgroundColor: c.hex }} />
              <strong className="text-[15px]">{c.name}</strong>
              <span className="text-[13px] text-[var(--muted)]">{c.hex} · <code>{c.token}</code></span>
              <span className="text-[13px]">{c.role}</span>
            </div>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PAIRS.map(([ratio, name, use, bg, fg]) => (
            <div key={name} className="flex flex-col gap-1.5 rounded-[16px] bg-[var(--card-bg)] p-3 text-[13px]">
              <span className="font-display grid h-16 place-items-center rounded-[12px] text-[30px] ring-1 ring-[var(--border)]" style={{ backgroundColor: bg, color: fg }}>
                {ratio}
              </span>
              <strong className="text-[15px]">{name}</strong>
              <span className={use === 'Never as text' ? 'font-bold text-[var(--heads-up)]' : 'text-[var(--muted)]'}>{use}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="attention" mile="Mile 2 · Attention" title="Attention" intro="Every view has one job, and the eye should land on it first. Yellow is reserved for that one CTA. Everything else steps down the ladder in color and shape, so the order holds even in grayscale.">
        <div className="flex flex-col gap-3 rounded-[18px] bg-[var(--card-bg)] p-6">
          <h3 className="text-[17px] font-bold">Emphasis ladder</h3>
          <ol className="flex flex-col">
            {LADDER.map(([level, name, use], i) => (
              <li key={level} className="grid items-center gap-x-5 gap-y-2 border-b border-[var(--border)] py-3.5 last:border-0 sm:grid-cols-[44px_200px_1fr]">
                <span className="font-display grid h-9 w-9 place-items-center rounded-full bg-[var(--asphalt)] text-[18px] text-[var(--on-asphalt)]">{level}</span>
                <span>{LADDER_SAMPLES[i]}</span>
                <span className="text-[15px]"><strong>{name}.</strong> {use}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
          <Spec title="Do and don't, with the squint test" recipe="Blur a screenshot (about 8 px). The first thing you see must be the CTA.">
            <AttentionDemo />
          </Spec>
          <div className="flex flex-col gap-3 rounded-[18px] bg-[var(--card-bg)] p-6 text-[15px]">
            <h3 className="text-[17px] font-bold">Shape carries meaning</h3>
            {SHAPES.map(([shape, meaning]) => (
              <span key={shape} className="flex items-start gap-2.5"><CheckIcon status="ok" size={18} /><span><strong>{shape}</strong> = {meaning}</span></span>
            ))}
            <h3 className="mt-2 text-[17px] font-bold">Yellow may be</h3>
            {['The one primary CTA per view', 'The home hero while it holds the first question', 'A thin road line (3 px dashes)', 'The RouteBike wheels on the route', 'The logo (never recolor it)'].map((t) => (
              <span key={t} className="flex items-start gap-2.5"><CheckIcon status="ok" size={18} />{t}</span>
            ))}
            <span className="flex items-start gap-2.5"><CheckIcon status="warn" size={18} />Not: active items, headings, values, chips, badges, counts, link underlines, tickers</span>
          </div>
        </div>
      </Section>

      <Section id="type" mile="Mile 3 · Type" title="Type" intro="Bricolage Grotesque for headlines, prices and numbers, like road signage. DM Sans for everything people read, at least 16 px.">
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col gap-4 rounded-[18px] bg-[var(--card-bg)] p-6">
            <span className="font-display text-[clamp(56px,7vw,96px)]">Fits your ride.</span>
            <code className="text-[13px] text-[var(--muted)]">font-display · width 75 · 800 · caps · line height 0.9 · tracking -1%</code>
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              {[
                ['H1', 96],
                ['H2', 56],
                ['H3', 32],
              ].map(([l, s]) => (
                <span key={l} className="font-display" style={{ fontSize: `${Number(s) / 2}px` }}>
                  {l} {s}
                </span>
              ))}
              <span className="font-display text-[38px] tabular-nums">$1,899</span>
            </div>
          </div>
          <div className="flex flex-col gap-4 rounded-[18px] bg-[var(--card-bg)] p-6">
            <p className="text-lg leading-relaxed">
              Tell us your budget, how you ride and your size. Get 3 bikes that fit, checked for payload, battery safety, warranty and your state&apos;s rules.
            </p>
            <code className="text-[13px] text-[var(--muted)]">DM Sans · 400, 600, 700 · body 18 / small 16 · line height 1.5</code>
            <Eyebrow>Label · 13 px · 700 · caps · tracking 8%</Eyebrow>
            <p className="text-base">
              Links in text: <a href="#type" className="link-signal font-semibold">asphalt with a yellow underline</a>.
            </p>
          </div>
        </div>
      </Section>

      <Section id="voice" mile="Mile 4 · Voice" title="Voice" intro="Honest, plain, a little dry. Like a friend who reads spec sheets.">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-[18px] bg-[var(--card-bg)] p-6">
            <Eyebrow>Say</Eyebrow>
            {['We checked the spec sheet.', 'Not verified yet.', 'Cheap is fine. Cheap and wrong for you is not.', 'Commission never changes the order.'].map((t) => (
              <span key={t} className="flex items-start gap-2.5 text-base"><CheckIcon status="ok" size={18} />{t}</span>
            ))}
          </div>
          <div className="flex flex-col gap-3 rounded-[18px] bg-[var(--asphalt)] p-6 text-[var(--on-asphalt)]">
            <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--on-asphalt-muted)]">Don&apos;t</span>
            {['"We tested it."', 'Star ratings and "Review" titles', 'Em dashes', 'Orange for sales or hype', 'Yellow for anything but the CTA'].map((t) => (
              <span key={t} className="flex items-start gap-2.5 text-base"><Icon name="close" size={18} style={{ color: 'var(--on-asphalt-muted)' }} />{t}</span>
            ))}
          </div>
        </div>
      </Section>

      <Section id="icons" mile="Mile 5 · Icons" title="Icons" intro="All icons come from components/Icon.tsx: 24 px grid, currentColor, crisp strokes like road signs. Checks always through CheckIcon.">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-8">
          {ICON_NAMES.map((name) => (
            <div key={name} className="flex flex-col items-center gap-2 rounded-[14px] bg-[var(--card-bg)] p-4">
              <Icon name={name} size={24} />
              <code className="text-[11px] text-[var(--muted)]">{name}</code>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-[18px] bg-[var(--card-bg)] p-6 text-[15px]">
          <span className="flex items-center gap-2"><CheckIcon status="ok" /> <strong>Checked</strong> with source and date</span>
          <span className="flex items-center gap-2"><CheckIcon status="warn" /> <strong>Worth knowing</strong> before you buy</span>
          <span className="flex items-center gap-2"><CheckIcon status="unknown" /> <strong>Not verified yet</strong>, shown honestly</span>
          <span className="flex items-center gap-2"><RouteBike /> <code className="text-[13px] text-[var(--muted)]">RouteBike</code></span>
        </div>
      </Section>

      <Section id="blocks" mile="Mile 6 · Blocks" title="Blocks" intro="Build pages from these. Each shows its recipe and its emphasis level (DESIGN.md section 7), and every one here is interactive.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Spec title="Pills: CTA, secondary, choice" recipe="cta-primary · press rounded-full border-2 · choice: aria-pressed, selected = asphalt">
            <PillsDemo />
          </Spec>
          <Spec title="Option card (Fit Check)" recipe="option rounded-[14px] border-2 border-[var(--asphalt)], selected = asphalt">
            <OptionDemo />
          </Spec>
          <div className="lg:col-span-2">
            <Spec title="Route progress" recipe="<RouteProgress step={0..3} arriveFrom? />: clip-path road, translate bike, 400ms ease-in-out">
              <RouteDemo />
            </Spec>
          </div>
          <Spec title="Save toggle" recipe="<SaveButton>: press + icon-swap, saved = asphalt, bookmark fills in the text color, haptic tap">
            <SaveDemo />
          </Spec>
          <Spec title="Compare toggle" recipe="<CompareButton bike>: press + icon-swap plus → check, asphalt when on, haptic tap · full (3 others) = link 'Compare is full (3)' to /compare">
            <CompareToggleDemo />
          </Spec>
          <div className="lg:col-span-2">
            <Spec title="Ranked row (results #4 and on)" recipe="<RankedList> of <RankedRow match rank>: steel border, rank + thumb, 3 checks + range, Save + Compare + Full profile link · no price CTA, never yellow · 10 rows, then Show more">
              <RankedRowDemo />
            </Spec>
          </div>
          <Spec title="Async button" recipe="disable at once · <AsyncLabel busy={useDelayedPending(pending)} busyText> · 300 ms delay, 500 ms minimum">
            <AsyncDemo />
          </Spec>
          <Spec title="Undo toast" recipe="remove at once · <UndoToast id message onUndo onDone> · toast-in / toast-out, 6 s, pauses on hover">
            <UndoDemo />
          </Spec>
          <Spec title="Save toast and saved count" recipe="announceSave() · one <SaveToastHost> · <ActionToast action={href | onClick}> · sits above the compare bar · phone header count = tap-target, rolls">
            <SaveToastDemo />
          </Spec>
          <Spec title="Expander" recipe="aria-expanded + chevron · expander[data-open] + inert">
            <ExpanderDemo />
          </Spec>
          <Spec title="Form field with error" recipe="2px steel border · aria-invalid · role=alert beside it · shake on submit">
            <FormDemo />
          </Spec>
          <Spec title="Rolling number" recipe="<RollingNumber value={n} />">
            <RollDemo />
          </Spec>
          <Spec title="Heads-up box and asphalt panel" recipe="border-2 border-[var(--heads-up)] · rounded-[20px] bg-[var(--asphalt)]">
            <p className="rounded-[14px] border-2 border-[var(--heads-up)] bg-[var(--card-bg)] p-4 text-[15px] leading-relaxed">
              <strong>Buying for a teen?</strong> Many fast &quot;e-bikes&quot; sold to teens are legally electric motorcycles.
            </p>
            <div className="flex flex-col gap-2 rounded-[20px] bg-[var(--asphalt)] p-6 text-[var(--on-asphalt)]">
              <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--on-asphalt-muted)]">How we pick</span>
              <span className="font-display text-[36px]">We check what most reviews skip</span>
            </div>
          </Spec>
          <Spec title="Compare bar" recipe="fixed outer (centering) + toast-in inner, count rolls">
            <CompareBarDemo />
          </Spec>
        </div>
        <Ticker items={['Payload checked', 'Battery certification', 'Real-world range', 'Legal in your state']} label="Ticker example" />
      </Section>

      <Section id="motion" mile="Mile 7 · Motion" title="Motion" intro="Buttons lift 2 px. Everything stands still for reduced motion. Within that: should it move, does it answer at once, where should the eye go, how should it move, can people hit it, can they finish.">
        <div className="overflow-x-auto rounded-[18px] bg-[var(--card-bg)]">
          <table className="w-full min-w-[34rem] text-[15px]">
            <thead>
              <tr className="bg-[var(--asphalt)] text-left text-[var(--on-asphalt)]">
                <th className="px-4 py-3 font-bold">Token</th>
                <th className="px-4 py-3 font-bold">Value</th>
                <th className="px-4 py-3 font-bold">Use</th>
              </tr>
            </thead>
            <tbody>
              {MOTION_TOKENS.map(([t, v, u]) => (
                <tr key={t} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-4 py-2.5"><code className="text-[13px] font-bold">{t}</code></td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--muted)]">{v}</td>
                  <td className="px-4 py-2.5">{u}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Spec title="Arriving after an action" recipe="arrive + --order (90ms) · stagger + --stagger-gap (70ms for 3)">
            <EntranceDemo />
          </Spec>
          <Spec title="Haptics (8.5)" recipe="haptic('tap' | 'success' | 'error', event) · vibrate on Android, switch tick on iOS 18+, never from the keyboard">
            <HapticsDemo />
          </Spec>
          <div className="flex flex-col gap-3 rounded-[18px] bg-[var(--card-bg)] p-6 text-[15px]">
            <h3 className="text-[17px] font-bold">Never</h3>
            {[
              'transition: all, or animating width, height, top, left',
              'Entrances on first page load',
              'Animating keyboard actions or things used all day',
              'Scale from 0, bounce, pulsing badges',
              'Hover motion on touch screens',
              'Shake on blur, or on anything but a failed submit',
              'Motion that ignores reduced motion',
              'A confirm dialog for something Undo can fix',
              'A spinner before 300 ms, or one that flashes for less than 500 ms',
              'Haptics on keyboard input, hover, typing or every tap',
            ].map((r) => (
              <span key={r} className="flex items-start gap-2.5"><CheckIcon status="warn" size={18} />{r}</span>
            ))}
          </div>
        </div>
      </Section>

      <Section id="checklist" mile="Finish" title="New-page checklist" intro="Run this before a new page ships.">
        <ol className="grid gap-3 sm:grid-cols-2">
          {[
            'Built from the blocks above. A new variant goes into DESIGN.md and this page first.',
            'Exactly one yellow CTA per view, nothing else yellow. Green and orange only for check status, kept small.',
            'Every element has a level on the emphasis ladder. Nothing secondary is louder than the CTA.',
            'Squint test: blur a desktop and a phone screenshot. The first thing you see is the CTA.',
            'Display type for headlines and numbers only. Body DM Sans, 16 px or more.',
            'Icons only from components/Icon.tsx; checks through CheckIcon.',
            'Motion only from the motion classes; walk the six questions.',
            'Every state designed: empty, loading, error, success.',
            'Tested: keyboard only, phone width, dark mode, reduced motion.',
            'Voice: plain, no em dashes, no "Review", sources shown, commission disclosed.',
          ].map((item, i) => (
            <li key={item} className="flex gap-3 rounded-[16px] bg-[var(--card-bg)] p-4 text-[15px]">
              <span className="font-display grid h-9 w-9 flex-none place-items-center rounded-full bg-[var(--asphalt)] text-[18px] text-[var(--on-asphalt)]">{i + 1}</span>
              {item}
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
