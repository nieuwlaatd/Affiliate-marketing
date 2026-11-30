import type { Metadata } from 'next';
import { getAllBikes } from '@/lib/ebike-data';
import { STATES } from '@/lib/state-data';
import type { StateRule } from '@/lib/ride';
import ResultsClient from '@/components/fitcheck/ResultsClient';

// Personal results: useful for the visitor, not a page for Google.
export const metadata: Metadata = {
  title: 'Your 3 Bikes',
  robots: { index: false, follow: true },
};

export const revalidate = 3600;

export default async function ResultsPage() {
  const bikes = await getAllBikes();
  const states: StateRule[] = STATES.map((s) => ({
    abbr: s.abbreviation,
    name: s.name,
    classSystem: s.classSystem,
    licenseRequired: s.licenseRequired,
  })).sort((a, b) => a.name.localeCompare(b.name));
  return <ResultsClient bikes={bikes} states={states} />;
}
