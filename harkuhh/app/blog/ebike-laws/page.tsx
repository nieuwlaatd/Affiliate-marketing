import type { Metadata } from 'next';
import Link from 'next/link';
import { STATES } from '@/lib/state-data';
import { AUTHOR, SITE } from '@/lib/editorial';
import StateLawCheck, { type StateLaw } from '@/components/guides/StateLawCheck';

/**
 * Hub 2 (BestBikeForMe 2.0): e-bike laws in plain English, a state check that
 * writes to "Your ride", and when an "e-bike" is legally a motorcycle.
 * Replaces ebike-classes-explained and how-fast-do-ebikes-go (both 301 here).
 * State facts come from lib/state-data.ts; no page per state.
 */

const TITLE = 'E-Bike Laws by State, and When an "E-Bike" Is Really a Motorcycle';
const DESCRIPTION =
  'Class 1, 2 and 3 in plain English, the rules in your state in one click, and how to tell an e-bike from an electric dirt bike before you buy one for yourself or your teen.';
const PUBLISHED = '2026-11-30';

export const metadata: Metadata = {
  title: 'E-Bike Laws by State and E-Bike vs. E-Moto',
  description: DESCRIPTION,
  alternates: { canonical: '/blog/ebike-laws' },
  openGraph: { title: TITLE, description: DESCRIPTION, type: 'article', publishedTime: PUBLISHED },
};

export default function EbikeLawsPage() {
  const states: StateLaw[] = STATES.map((s) => ({
    abbr: s.abbreviation,
    name: s.name,
    classSystem: s.classSystem,
    licenseRequired: s.licenseRequired,
    helmetRequired: s.helmetRequired,
    maxSpeed: s.maxSpeed,
    bikePaths: s.bikePaths,
    lawSummary: s.lawSummary,
  })).sort((a, b) => a.name.localeCompare(b.name));
  const withClasses = states.filter((s) => s.classSystem).length;
  const withLicense = states.filter((s) => s.licenseRequired).map((s) => s.name);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: TITLE,
    description: DESCRIPTION,
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    author: { '@type': 'Organization', name: AUTHOR.name, url: `${SITE.url}${AUTHOR.url}` },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    mainEntityOfPage: `${SITE.url}/blog/ebike-laws`,
  };

  return (
    <div className="mx-auto max-w-[760px] px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <article>
        <nav className="mb-6 text-sm text-[var(--muted)]" aria-label="Breadcrumb">
          <Link href="/blog" className="hover:text-[var(--foreground)]">Guides</Link>
          <span className="mx-2">›</span>
          <span className="text-[var(--foreground)]">Rules</span>
        </nav>

        <header className="mb-8 flex flex-col gap-4">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Rules · 9 min read</span>
          <h1 className="font-display text-[clamp(40px,5.5vw,68px)]">E-bike laws by state, and when an &quot;e-bike&quot; is really a motorcycle</h1>
          <p className="text-lg leading-relaxed text-[var(--muted)]">{DESCRIPTION}</p>
          <span className="text-sm text-[var(--muted)]">
            By <Link href={AUTHOR.url} className="link-signal font-medium">{AUTHOR.name}</Link> · <time dateTime={PUBLISHED}>November 30, 2026</time>
          </span>
        </header>

        <div className="prose-bbfm">
          <h2>The short version</h2>
          <p>
            In most of the US, an e-bike is treated like a bicycle as long as it has working pedals, a motor of 750 watts or less, and it fits one of three classes. That is good news: no license, no registration, no insurance, and you can ride where bicycles go. Of the {states.length} states in our notes, {withClasses} use the three-class system. The rest write their own rules, and {withLicense.length === 1 ? withLicense[0] + ' requires' : withLicense.join(' and ') + ' require'} a license or registration.
          </p>
          <p>The moment a bike goes faster, has a bigger motor, or loses its pedals, it usually stops being an e-bike in the eyes of the law. More on that below, because it matters most when you are buying for a teenager.</p>

          <h2>The three classes</h2>
          <table>
            <thead>
              <tr><th></th><th>Class 1</th><th>Class 2</th><th>Class 3</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>How the motor helps</strong></td><td>Only when you pedal</td><td>Pedal assist plus a throttle</td><td>Only when you pedal</td></tr>
              <tr><td><strong>Motor stops helping at</strong></td><td>20 mph</td><td>20 mph</td><td>28 mph</td></tr>
              <tr><td><strong>Bike paths</strong></td><td>Usually allowed</td><td>Usually allowed</td><td>Often not allowed</td></tr>
              <tr><td><strong>Age and helmet</strong></td><td>Few limits</td><td>Few limits</td><td>Often 16+ and a helmet</td></tr>
            </tbody>
          </table>
          <p>
            <strong>Class 1</strong> is the easy pass: accepted almost everywhere a regular bike is, including many trails. <strong>Class 2</strong> adds a throttle, which is great for starting at lights and for riders with sore knees, though some paths limit throttles. <strong>Class 3</strong> assists up to 28 mph, which makes a real difference on a road commute (10 miles takes about 21 minutes instead of 30), but it is often kept off multi-use paths and in many states comes with a minimum age and a helmet rule.
          </p>
          <p>These speeds are where the motor stops helping. You can pedal faster on your own; the motor just will not assist above the limit.</p>
        </div>

        <StateLawCheck states={states} />

        <div className="prose-bbfm">
          <h2>When an &quot;e-bike&quot; is legally a motorcycle</h2>
          <p>
            Some of the most searched &quot;electric bikes&quot; in the US are not e-bikes at all. Electric dirt bikes and e-motos (the best known are made by Surron, Talaria and Stark) have motors many times stronger than 750 watts and top speeds far above 28 mph. Under most state laws that makes them a moped, a motorcycle or an off-road vehicle. On public roads they typically need registration, a license and insurance, and they are not allowed on bike paths or sidewalks. Many are sold for off-road use only.
          </p>
          <p>The same goes for a regular e-bike that has been &quot;unlocked&quot; to go faster than its class: once it can go past the class limit, it may no longer count as an e-bike, and unlocking usually voids the warranty.</p>

          <h3>Six signs it is not a legal e-bike</h3>
          <ul>
            <li>No working pedals, or pedals that are clearly just for show.</li>
            <li>A top speed above 28 mph, or an &quot;off-road&quot; or &quot;unlimited&quot; mode.</li>
            <li>A motor rated above 750 watts.</li>
            <li>Sold as an &quot;electric dirt bike&quot;, &quot;e-moto&quot; or &quot;electric motorcycle&quot;.</li>
            <li>A key or ignition, or a big battery measured in kilowatt-hours.</li>
            <li>&quot;Not street legal&quot; or &quot;for off-road use only&quot; in the fine print.</li>
          </ul>

          <h2>Buying for a teen</h2>
          <p>
            Check three things before you buy. First, the class: Class 3 is limited to riders 16 and older in many states, so a Class 1 or Class 2 bike is the safer choice for younger teens. Second, your state and city: some states set their own minimum age (New Jersey, for example, now sets 15), and a growing number of cities and counties add their own age limits or path rules. Third, the six signs above. If a bike shows any of them, treat it as a motor vehicle, not a bicycle.
          </p>
          <p>
            Our <Link href="/fit-check">Fit Check</Link> has a &quot;Who&apos;s riding: my teen&quot; option. It flags Class 3 bikes and any bike that may not count as an e-bike, so you see the problem before you buy, not after a ticket.
          </p>

          <h2>How the Fit Check uses your state</h2>
          <p>
            When you pick a state above, it is saved in &quot;Your ride&quot;. From then on every bike in the <Link href="/fit-check">Fit Check</Link>, in <Link href="/bikes">Browse</Link> and on bike pages gets a &quot;Legal in your state&quot; check. It warns when a state requires a license or registration, when a state has no class system, when a bike is sold as Class 3 with a throttle (which many states do not allow), and when the top speed is above 28 mph.
          </p>

          <h2>Good to know</h2>
          <p>
            This page is a plain-English summary, not legal advice. E-bike rules change fast, especially at the city level, and parks, private trails and campuses set their own rules. When in doubt, check your city&apos;s website or ask a local bike shop. Spot something out of date? Email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> and we will correct it.
          </p>
        </div>

        <aside className="mt-12 flex flex-col items-start gap-4 rounded-[20px] bg-[var(--asphalt)] p-8 text-[var(--on-asphalt)]">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--on-asphalt-muted)]">Done reading?</span>
          <h2 className="font-display text-[clamp(32px,4vw,44px)]">Get 3 bikes that are legal where you ride</h2>
          <p className="text-[var(--on-asphalt-muted)]">Budget, how you ride, your size. 60 seconds, no account.</p>
          <Link href="/fit-check" className="cta-primary inline-flex min-h-12 items-center rounded-full bg-[var(--cta)] px-6 font-bold text-[var(--cta-ink)]">
            Start the Fit Check
          </Link>
        </aside>
      </article>
    </div>
  );
}
