import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllBikes } from '@/lib/ebike-data';
import { STATES } from '@/lib/state-data';
import { OWNER_REPORT_REWARD } from '@/lib/owner-reports';
import OwnerReportForm from '@/components/owner-report/OwnerReportForm';

// Een formulier, geen content voor Google. De goedgekeurde rapporten komen later
// op de pagina's waar ze over gaan.
export const metadata: Metadata = {
  title: 'Share Your E-Bike Owner Report',
  description: 'Own an e-bike? Tell other riders how far it really goes and what broke. We check every report and publish the good and the bad.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/owner-report' },
};

export const revalidate = 3600;

export default async function OwnerReportPage() {
  const bikes = (await getAllBikes())
    .map((b) => ({ slug: b.slug, label: `${b.brand} ${b.model}` }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const states = STATES.map((s) => ({ abbr: s.abbreviation, name: s.name })).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-3">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Owner Reports</span>
        <h1 className="font-display text-[clamp(48px,6vw,80px)]">How far does your e-bike really go?</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
          Brands test range with a light rider on flat ground. You know what it does with you on it. Your answers help the next buyer pick a bike that fits, and they take about 3 minutes.
        </p>
      </div>

      <section aria-labelledby="rules-title" className="flex flex-col gap-3 rounded-[16px] bg-[var(--card-bg)] p-6">
        <h2 id="rules-title" className="font-display text-[32px]">How we use your report</h2>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed">
          <li>We email you to ask for proof of purchase, such as an order confirmation. We publish nothing before that.</li>
          <li>We publish good and bad reports alike. We never edit what you found, only typos.</li>
          <li>We show your first name or nickname and your state. Your email address is never published or shared.</li>
          {OWNER_REPORT_REWARD ? (
            <li>
              Every approved report gets a {OWNER_REPORT_REWARD}. You get it whether your report is positive or negative.
            </li>
          ) : null}
        </ul>
      </section>

      <OwnerReportForm bikes={bikes} states={states} />

      <p className="text-sm leading-relaxed text-[var(--muted)]">
        Questions about how we check bikes? Read <Link href="/how-we-check" className="link-signal">how we check</Link> and our{' '}
        <Link href="/privacy" className="link-signal">privacy policy</Link>.
      </p>
    </div>
  );
}
