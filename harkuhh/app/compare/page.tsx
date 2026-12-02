import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getAllBikes } from '@/lib/ebike-data';
import { STATES } from '@/lib/state-data';
import type { StateRule } from '@/lib/ride';
import CompareClient from './CompareClient';

export const metadata: Metadata = {
  title: 'Compare E-Bikes Side by Side | Fit Checks, Specs & Price',
  description:
    'Put up to 3 electric bikes side by side: the checks for your ride first, then range, payload, weight, motor and price, with an option to show only the differences.',
  alternates: { canonical: '/compare' },
};

export default async function ComparePage() {
  const allBikes = await getAllBikes();
  const states: StateRule[] = STATES.map((s) => ({ abbr: s.abbreviation, name: s.name, classSystem: s.classSystem, licenseRequired: s.licenseRequired }));

  return (
    <Suspense>
      <CompareClient initialBikes={allBikes} states={states} />
    </Suspense>
  );
}
