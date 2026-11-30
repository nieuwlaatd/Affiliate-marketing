import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE, SCORING_AXES } from '@/lib/editorial';
import CheckIcon from '@/components/fitcheck/CheckIcon';

export const metadata: Metadata = {
  title: 'How We Check E-Bikes',
  description:
    'What we check on every e-bike (payload, height range, battery certification, warranty, state rules), where the data comes from, and how the Fit Check ranks bikes. We do not test-ride every bike, and we say so.',
  alternates: { canonical: '/how-we-check' },
};

const CHECKS = [
  { name: 'Payload', how: 'The maximum load the brand rates the bike for, compared with your weight plus what you carry and a 10% safety margin. A bike that cannot carry you safely is never in your results.', source: 'Brand spec sheet or manual' },
  { name: 'Fits your height', how: 'The rider height range the brand publishes for the frame, compared with your height.', source: 'Brand sizing chart' },
  { name: 'Battery', how: 'Whether the e-bike system (UL 2849) or the battery (UL 2271) is certified. We only mark this as checked when we have seen proof. Until then it says "not verified yet".', source: 'Brand documents, UL listings' },
  { name: 'Warranty', how: 'How many years the brand covers the bike. One year is common for budget brands and worth knowing before you buy.', source: 'Brand warranty page' },
  { name: 'Legal in your state', how: 'The bike class and top speed against your state: does it use the three-class system, does it require a license or registration, and is the bike sold as Class 3 with a throttle, which many states do not allow.', source: 'State e-bike laws' },
  { name: 'Bike weight', how: 'The weight of the bike against how you store it. Above 55 lb is hard on stairs; above 70 lb is heavy to lift for anyone.', source: 'Brand spec sheet' },
];

export default function HowWeCheckPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav className="mb-4 text-sm text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--foreground)]">Home</Link>
        <span className="mx-2">›</span>
        <span className="text-[var(--foreground)]">How we check</span>
      </nav>

      <h1 className="font-display mb-4 text-[clamp(48px,6vw,80px)]">How we check e-bikes</h1>
      <p className="mb-10 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
        We do not test-ride every bike, and we will not pretend to. What we do is check the things most reviews skip, the things that decide whether a bike is right for you, and show where every answer comes from.
      </p>

      <h2 className="font-display mb-4 text-[40px]">The checks</h2>
      <div className="flex flex-col gap-3">
        {CHECKS.map((c) => (
          <div key={c.name} className="rounded-[16px] border border-[var(--border)] bg-[var(--card-bg)] p-5">
            <h3 className="text-lg font-bold">{c.name}</h3>
            <p className="mt-1.5 leading-relaxed">{c.how}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">Source: {c.source}</p>
          </div>
        ))}
      </div>

      <h2 className="font-display mb-4 mt-12 text-[40px]">What the marks mean</h2>
      <ul className="flex flex-col gap-3 text-base">
        <li className="flex items-start gap-3"><CheckIcon status="ok" /><span><strong>Checked.</strong> We have a source, and it shows next to the check.</span></li>
        <li className="flex items-start gap-3"><CheckIcon status="warn" /><span><strong>Worth knowing.</strong> Not a dealbreaker for everyone, but you should know before you buy.</span></li>
        <li className="flex items-start gap-3"><CheckIcon status="unknown" /><span><strong>Not verified yet.</strong> We could not confirm it. We show this honestly instead of guessing.</span></li>
      </ul>

      <div className="prose-bbfm mt-12">
        <h2>How the Fit Check ranks bikes</h2>
        <ol>
          <li><strong>Hard rules first.</strong> The bike is still sold, costs no more than your budget, and is rated to carry you plus 10%. If you asked for a step-through frame or a throttle, that is required too.</li>
          <li><strong>Then fit.</strong> How well the bike suits what you will use it for, whether its real-world range covers your ride, and how it does on the checks above. A failed check costs points; an unknown check costs nothing but never helps.</li>
          <li><strong>A verified battery wins the top spot.</strong> When one of your matches has a verified battery certification, it goes ahead of unverified bikes for first place.</li>
          <li><strong>Commission never counts.</strong> We may earn a commission when you buy through our links. How much we would earn is not part of the ranking.</li>
        </ol>

        <h2>Real-world range</h2>
        <p>
          Brands measure range with a light rider on flat ground at the lowest assist level. We show an estimate of 60 to 70 percent of the claim, which is closer to what a typical rider gets on moderate assist. It is an estimate, not a measurement, and we label it that way.
        </p>

        <h2>The scores on bike pages</h2>
        <p>Bike profiles also show a 0 to 10 score on six axes, built from published specifications and weighed the same way for every brand:</p>
        <ul>
          {SCORING_AXES.map((a) => (
            <li key={a.key}><strong>{a.label}:</strong> {a.what}</li>
          ))}
        </ul>

        <h2>Found an error?</h2>
        <p>
          Accuracy matters more to us than being first. If a spec, a check or a price looks wrong, email{' '}
          <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> and we will review it and correct it.
        </p>
      </div>

      <div className="mt-12 flex flex-col items-start gap-4 rounded-[18px] bg-[var(--asphalt)] p-8 text-[var(--on-asphalt)]">
        <h2 className="font-display text-[36px]">See the checks on your bikes</h2>
        <p className="text-[var(--on-asphalt-muted)]">Three questions, sixty seconds, no account.</p>
        <Link href="/fit-check" className="cta-primary inline-flex min-h-12 items-center rounded-full bg-[var(--cta)] px-6 font-bold text-[var(--cta-ink)]">
          Start the Fit Check
        </Link>
      </div>
    </div>
  );
}
