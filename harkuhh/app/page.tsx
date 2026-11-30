import type { Metadata } from 'next';
import Link from 'next/link';
import { BUDGETS } from '@/lib/ride';

export const metadata: Metadata = {
  title: 'Best Bike For Me | Find the E-Bike That Fits Your Ride',
  description:
    "Tell us your budget, how you ride and your size. Get 3 e-bikes that fit, checked for payload, battery safety, warranty and your state's rules. 3 questions, 60 seconds, no account.",
  alternates: { canonical: '/' },
};

const CHECKS = ['Payload checked', 'Battery certification', 'Real-world range', 'Warranty and service', 'Legal in your state', 'Fits your height'];

const REGRETS = [
  { n: '01', title: 'Too heavy to live with', body: 'Stairs, car racks, a small hallway. We weigh it against how you store it.', check: 'Weight check', tone: 'bg-[var(--surface)]' },
  { n: '02', title: 'Range way below the claim', body: 'Brands quote best-case miles. We show what a real rider gets, next to your ride.', check: 'Real-range check', tone: 'bg-[var(--card-bg)]' },
  { n: '03', title: "A battery or brand you can't trust", body: 'Certification, warranty, who fixes it. Cheap is fine. Risky is not.', check: 'Trust check', tone: 'bg-[var(--signal)] text-[var(--asphalt)]' },
  { n: '04', title: 'Not legal where you ride', body: 'Classes, age limits, and states that now want a license. Checked for your state.', check: 'State check', tone: 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' },
];

const GUIDES = [
  { href: '/blog/best-ebikes-for-heavy-riders', tag: 'Most read', title: 'Payload for heavy riders', body: 'Every major brand compared on how much weight it is rated to carry.', tone: 'bg-[var(--card-bg)] border-2 border-[var(--asphalt)]' },
  { href: '/blog/ebike-classes-explained', tag: 'Rules', title: 'E-bike classes and laws', body: 'Class 1, 2 and 3 in plain English, and what changes when a bike goes faster.', tone: 'bg-[var(--surface)]' },
  { href: '/blog/how-to-choose-an-electric-bike', tag: 'Start here', title: 'How to choose an e-bike', body: 'The numbers that matter, and the ones brands use to distract you.', tone: 'bg-[var(--surface)]' },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">{children}</span>;
}

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-7 px-4 py-6 sm:px-8 sm:py-8">
      <Eyebrow>Mile 0 · Start here</Eyebrow>

      {/* HERO: the first Fit Check question lives here */}
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <section className="flex flex-col gap-6 rounded-[20px] bg-[var(--signal)] p-7 text-[var(--asphalt)] sm:p-10">
          <h1 className="font-display text-[clamp(52px,7vw,96px)]">
            Find the e-bike that fits your{' '}
            <span className="rounded-[10px] bg-[var(--asphalt)] px-[0.12em] text-[var(--signal)]">ride.</span>
          </h1>
          <p className="max-w-[540px] text-lg leading-relaxed">
            Tell us your budget, how you ride and your size. Get 3 bikes that fit, checked for payload, battery safety, warranty and your state&apos;s rules.{' '}
            <strong>3 questions. 60 seconds. No account.</strong>
          </p>
          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-bold">What&apos;s your budget?</h2>
            <div className="flex flex-wrap gap-2.5">
              {BUDGETS.map((b) => (
                <Link
                  key={b.id}
                  href={`/fit-check?budget=${b.id}`}
                  className={`inline-flex min-h-12 items-center rounded-full border-2 border-[var(--asphalt)] bg-white px-5 text-[15px] font-semibold text-[#1D2125] hover:bg-[#1D2125] hover:text-[#EFEEEA] ${b.id === 'unsure' ? 'border-dashed' : ''}`}
                >
                  {b.id === 'unsure' ? "Not sure, show me what's worth it" : b.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="What a result looks like" className="relative flex min-h-[400px] flex-col justify-between gap-4 overflow-hidden rounded-[20px] bg-[var(--surface)] p-7">
          <Eyebrow>Example result</Eyebrow>
          <svg viewBox="0 0 420 260" className="h-[220px] w-full" fill="none" aria-hidden="true">
            <path d="M-10 244 C 90 204, 160 254, 240 224 S 380 194, 440 214" stroke="var(--asphalt)" strokeWidth="26" strokeLinecap="round" />
            <path d="M-10 244 C 90 204, 160 254, 240 224 S 380 194, 440 214" stroke="var(--signal)" strokeWidth="4" strokeDasharray="14 12" />
            <circle cx="110" cy="170" r="54" stroke="var(--foreground)" strokeWidth="7" />
            <circle cx="310" cy="170" r="54" stroke="var(--foreground)" strokeWidth="7" />
            <path d="M110 170 L190 170 Q 225 160 272 82 L310 170" stroke="var(--foreground)" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M190 170 L168 94 M110 170 L172 108" stroke="var(--foreground)" strokeWidth="7" strokeLinecap="round" />
            <path d="M150 88 H190" stroke="var(--foreground)" strokeWidth="9" strokeLinecap="round" />
            <path d="M272 82 L262 54 H296" stroke="var(--foreground)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="205" y="112" width="44" height="18" rx="6" transform="rotate(-52 227 121)" fill="var(--signal)" />
          </svg>
          <div className="flex min-w-[250px] flex-col gap-2.5 self-end rounded-[14px] bg-[var(--card-bg)] p-5 shadow-[var(--shadow-card)]">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Why it fits you</span>
            <span className="flex items-center gap-2 text-[15px]"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--highway)" strokeWidth="3" aria-hidden="true"><path d="M5 12l4 4L19 7" /></svg>Carries you and your gear, with room to spare</span>
            <span className="flex items-center gap-2 text-[15px]"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--highway)" strokeWidth="3" aria-hidden="true"><path d="M5 12l4 4L19 7" /></svg>Real range covers your ride twice</span>
            <span className="flex items-center gap-2 text-[15px]"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--heads-up)" strokeWidth="2.5" aria-hidden="true"><path d="M12 3l9 17H3z" /><path d="M12 10v4M12 17v.5" /></svg>Only a 1-year warranty</span>
          </div>
        </section>
      </div>

      {/* TICKER: what we check, drifting by like scenery */}
      <div aria-label="What we check on every bike" className="overflow-hidden rounded-full bg-[var(--asphalt)] py-4 text-[var(--signal)]">
        <div className="ticker-track font-display text-[22px]">
          {[...CHECKS, ...CHECKS].map((c, i) => (
            <span key={i} aria-hidden={i >= CHECKS.length ? true : undefined} className="flex items-center gap-11">
              {c}<span aria-hidden="true">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* REGRET */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display max-w-[720px] text-[clamp(40px,4.5vw,60px)]">Most e-bike regret comes from 4 things</h2>
          <Eyebrow>Mile 1 · Before you buy</Eyebrow>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {REGRETS.map((r) => (
            <article key={r.n} className={`flex min-h-[220px] flex-col gap-3 rounded-[18px] p-6 ${r.tone}`}>
              <span className="font-display text-[44px]">{r.n}</span>
              <h3 className="text-[21px] font-bold leading-snug">{r.title}</h3>
              <p className="text-[15px] leading-relaxed">{r.body}</p>
              <span className="mt-auto text-[13px] font-bold">{r.check}</span>
            </article>
          ))}
        </div>
        <Link href="/fit-check" className="cta-primary inline-flex min-h-[52px] items-center gap-2.5 self-start rounded-full bg-[var(--cta)] px-6 text-base font-bold text-[var(--cta-ink)]">
          Check my fit in 60 seconds
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </section>

      {/* GUIDES */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-[clamp(40px,4.5vw,60px)]">Guides worth the read</h2>
          <Eyebrow>Mile 2 · Know more</Eyebrow>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {GUIDES.map((g) => (
            <Link key={g.href} href={g.href} className={`flex min-h-[230px] flex-col gap-3.5 rounded-[18px] p-7 text-[var(--foreground)] ${g.tone}`}>
              <span className="self-start rounded-full bg-[var(--background)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em]">{g.tag}</span>
              <h3 className="font-display text-[36px]">{g.title}</h3>
              <p className="text-[15px] leading-relaxed">{g.body}</p>
              <span className="link-signal mt-auto self-start font-bold">Read the guide</span>
            </Link>
          ))}
        </div>
      </section>

      {/* TRUST */}
      <section className="flex flex-col gap-4 rounded-[20px] bg-[var(--asphalt)] p-8 text-[var(--on-asphalt)] sm:p-10">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--on-asphalt-muted)]">How we pick</span>
        <h2 className="font-display text-[clamp(36px,4vw,52px)]">We check what most reviews skip</h2>
        <p className="max-w-[760px] text-base leading-relaxed">
          We don&apos;t test-ride every bike, and we don&apos;t pretend to. We check payload, height range, battery certification, warranty and the rules in your state, and every check shows where it comes from. When we haven&apos;t verified something yet, we say so. Commissions never change the order.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/how-we-check" className="inline-flex min-h-12 items-center rounded-full bg-[var(--signal)] px-5 font-semibold text-[#1D2125]">How we check</Link>
          <Link href="/about" className="inline-flex min-h-12 items-center rounded-full border-2 border-[var(--on-asphalt)] px-5 font-semibold text-[var(--on-asphalt)] hover:bg-[var(--asphalt-hover)]">About us</Link>
        </div>
      </section>
    </div>
  );
}
