import type { Metadata } from 'next';
import FitCheckClient from '@/components/fitcheck/FitCheckClient';

export const metadata: Metadata = {
  title: 'Fit Check: Find the E-Bike That Fits You',
  description:
    'Three questions, sixty seconds: your budget, how you ride and your size. Get 3 e-bikes that fit, checked for payload, battery safety, warranty and your state rules.',
  alternates: { canonical: '/fit-check' },
};

export default async function FitCheckPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return <FitCheckClient initialStep={one(sp.step)} initialBudget={one(sp.budget)} />;
}
