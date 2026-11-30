import Link from 'next/link';
import { dealerLine, dealersFor } from '@/lib/dealers';

/** One line: where you can test-ride or get service for this brand in your state. */
export default function DealerNearYou({ brand, stateName }: { brand: string; stateName?: string }) {
  const line = dealerLine(dealersFor(brand, stateName));
  if (!line) return null;
  return (
    <p className="flex items-start gap-2 rounded-[12px] bg-[var(--surface)] px-3.5 py-2.5 text-sm">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--highway)" strokeWidth="2.2" aria-hidden="true" className="mt-px flex-none">
        <path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
      <span>
        <strong>Try before you buy:</strong> {line}.{' '}
        <Link href="/stores" className="link-signal">See on the map</Link>
      </span>
    </p>
  );
}
