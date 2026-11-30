import type { Metadata } from 'next';
import { getAllBikes } from '@/lib/ebike-data';
import { STATES } from '@/lib/state-data';
import type { StateRule } from '@/lib/ride';
import SavedClient from '@/components/saved/SavedClient';

// Personal page: lives in the visitor's browser, not for Google.
export const metadata: Metadata = {
  title: 'Saved Bikes',
  robots: { index: false, follow: true },
};

export const revalidate = 3600;

export default async function SavedPage() {
  const bikes = await getAllBikes();
  const states: StateRule[] = STATES.map((s) => ({
    abbr: s.abbreviation,
    name: s.name,
    classSystem: s.classSystem,
    licenseRequired: s.licenseRequired,
  }));
  return <SavedClient bikes={bikes} states={states} />;
}
