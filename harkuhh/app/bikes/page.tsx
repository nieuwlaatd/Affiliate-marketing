import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getAllBikes } from '@/lib/ebike-data';
import { STATES } from '@/lib/state-data';
import type { StateRule } from '@/lib/ride';
import BrowseClient from '@/components/browse/BrowseClient';
import { buyInfoMap } from '@/lib/availability';

export const metadata: Metadata = {
  title: 'Browse E-Bikes: Filter by Fit, Price and Checks',
  description:
    'Every e-bike we cover, with the same checks as the Fit Check: payload, battery certification, warranty and whether it is legal in your state. Filter by price, frame, class, motor and range.',
  alternates: { canonical: '/bikes' },
};

export const revalidate = 3600;

export default async function BrowsePage() {
  const bikes = await getAllBikes();
  const states: StateRule[] = STATES.map((s) => ({
    abbr: s.abbreviation,
    name: s.name,
    classSystem: s.classSystem,
    licenseRequired: s.licenseRequired,
  }));
  const brands = [...new Set(bikes.map((b) => b.brand))].sort((a, b) => a.localeCompare(b));
  const buyMap = buyInfoMap(brands);
  return (
    <Suspense fallback={<div className="px-8 py-16 text-[var(--muted)]">Loading bikes...</div>}>
      <BrowseClient bikes={bikes} states={states} brands={brands} buyMap={buyMap} />
    </Suspense>
  );
}
