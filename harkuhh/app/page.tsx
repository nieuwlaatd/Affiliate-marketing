import Ticker from '@/components/Ticker';
import { Icon } from '@/components/Icon';
import ExampleResult, { pickExampleBike } from '@/components/home/ExampleResult';
import { getAllBikes } from '@/lib/ebike-data';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BUDGETS } from '@/lib/ride';

export const metadata: Metadata = {
  title: 'Best Bike For Me | Find the E-Bike That Fits Your Ride',
  description:
    "Tell us your budget, how you ride and your size. Get 3 e-bikes that fit, checked for payload, battery safety, warranty and your state's rules. 3 questions, 60 seconds, no account.",
  alternates: { canonical: '/' },
};

// Het voorbeeldresultaat komt uit de catalogus; elk uur vers.
export const revalidate = 3600;

const CHECKS = ['Payload checked', 'Battery certification', 'Real-world range', 'Warranty and service', 'Legal in your state', 'Fits your height'];

const REGRETS = [
  { n: '01', title: 'Too heavy to live with', body: 'Stairs, car racks, a small hallway. We weigh it against how you store it.', check: 'Weight check', tone: 'bg-[var(--surface)]' },
  { n: '02', title: 'Range way below the claim', body: 'Brands quote best-case miles. We show what a real rider gets, next to your ride.', check: 'Real-range check', tone: 'bg-[var(--card-bg)]' },
  { n: '03', title: "A battery or brand you can't trust", body: 'Certification, warranty, who fixes it. Cheap is fine. Risky is not.', check: 'Trust check', tone: 'bg-[var(--card-bg)] border-2 border-[var(--asphalt)]' },
  { n: '04', title: 'Not legal where you ride', body: 'Classes, age limits, and states that now want a license. Checked for your state.', check: 'State check', tone: 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' },
];

const GUIDES = [
  { href: '/blog/best-ebikes-for-heavy-riders', tag: 'Most read', title: 'Payload for heavy riders', body: 'Every major brand compared on how much weight it is rated to carry.', tone: 'bg-[var(--card-bg)] border-2 border-[var(--asphalt)]' },
  { href: '/blog/ebike-laws', tag: 'Rules', title: 'E-bike classes and laws', body: 'Class 1, 2 and 3 in plain English, and what changes when a bike goes faster.', tone: 'bg-[var(--surface)]' },
  { href: '/blog/how-to-choose-an-electric-bike', tag: 'Start here', title: 'How to choose an e-bike', body: 'The numbers that matter, and the ones brands use to distract you.', tone: 'bg-[var(--surface)]' },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">{children}</span>;
}

export default async function HomePage() {
  const bikes = await getAllBikes();
  const example = pickExampleBike(bikes);
  const listed = bikes.filter((b) => b.available !== false && b.price > 0).length;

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
                  className={`press inline-flex min-h-12 items-center rounded-full border-2 border-[var(--asphalt)] bg-white px-5 text-[15px] font-semibold text-[#1D2125] hover:bg-[#1D2125] hover:text-[#EFEEEA] ${b.id === 'unsure' ? 'border-dashed' : ''}`}
                >
                  {b.id === 'unsure' ? "Not sure, show me what's worth it" : b.label}
                </Link>
              ))}
            </div>
          </div>
          {/* Risico weg: wat het kost (niets) en wat we niet doen. Hormozi: moeite en twijfel omlaag. */}
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold">
            <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-2 w-2 flex-none rounded-full bg-[var(--asphalt)]" />Free, no account, no email</li>
            <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-2 w-2 flex-none rounded-full bg-[var(--asphalt)]" />{listed} bikes, same 6 checks each</li>
            <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-2 w-2 flex-none rounded-full bg-[var(--asphalt)]" />Commission never changes the order</li>
          </ul>
        </section>

        <ExampleResult bike={example} />
      </div>

      {/* TICKER: what we check, drifting by like scenery */}
      <Ticker items={CHECKS} label="What we check on every bike" />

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
          <Icon name="arrow-right" />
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
        <ul className="grid gap-3 text-[15px] sm:grid-cols-3">
          {[
            ['No paid spots', 'Brands cannot buy a place in your top 3.'],
            ['No star ratings', 'A check passes, needs a look, or is not verified yet.'],
            ['No fake tests', 'We never say "we tested it" about a bike we only read up on.'],
          ].map(([t, b]) => (
            <li key={t} className="flex flex-col gap-1 rounded-[14px] bg-[var(--asphalt-raised)] p-4">
              <strong className="text-[var(--on-asphalt)]">{t}</strong>
              <span className="text-[var(--on-asphalt-muted)]">{b}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/how-we-check" className="press inline-flex min-h-12 items-center rounded-full bg-[var(--on-asphalt)] px-5 font-bold text-[var(--asphalt)] hover:bg-white">How we check</Link>
          <Link href="/about" className="press inline-flex min-h-12 items-center rounded-full border-2 border-[var(--on-asphalt)] px-5 font-semibold text-[var(--on-asphalt)] hover:bg-[var(--asphalt-hover)]">About us</Link>
        </div>
      </section>

      {/* PRICE-DROP ALERTS (plan §4.6): geen generieke nieuwsbrief, maar een reden om terug te komen */}
      <section className="flex flex-wrap items-center gap-5 rounded-[20px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-6 sm:p-8">
        <span className="grid h-14 w-14 flex-none place-items-center rounded-full bg-[var(--surface)] text-[var(--foreground)]">
          <Icon name="bell" size={26} />
        </span>
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5">
          <Eyebrow>Finish · Not ready to buy?</Eyebrow>
          <h2 className="font-display text-[clamp(30px,3.4vw,42px)]">Get an alert when a bike you saved drops in price</h2>
          <p className="text-[15px] leading-relaxed text-[var(--muted)]">Save a bike, leave your email once, and we tell you when it gets cheaper. Nothing else, and every email has a one-click unsubscribe.</p>
        </div>
        <Link href="/saved#alerts" className="press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-5 font-semibold hover:bg-[var(--asphalt)] hover:text-[var(--on-asphalt)]">
          Set up price alerts
          <Icon name="arrow-right" size={18} />
        </Link>
      </section>
    </div>
  );
}
