import Link from 'next/link';
import { dealerLine, dealersFor } from '@/lib/dealers';
import { Icon } from '@/components/Icon';

/** One line: where you can test-ride or get service for this brand in your state. */
export default function DealerNearYou({ brand, stateName }: { brand: string; stateName?: string }) {
  const line = dealerLine(dealersFor(brand, stateName));
  if (!line) return null;
  return (
    <p className="flex items-start gap-2 rounded-[12px] bg-[var(--surface)] px-3.5 py-2.5 text-sm">
      <Icon name="map-pin" size={18} className="mt-px flex-none" style={{ color: 'var(--highway)' }} />
      <span>
        <strong>Try before you buy:</strong> {line}.{' '}
        <Link href="/stores" className="link-signal">See on the map</Link>
      </span>
    </p>
  );
}
