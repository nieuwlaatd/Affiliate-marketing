'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { BrowseItem } from '@/lib/browse';
import { useShortlist } from '@/lib/shortlist-context';
import { trackBikeAddedToComparison } from '@/lib/analytics';
import SaveButton from '@/components/SaveButton';
import CheckIcon from '@/components/fitcheck/CheckIcon';

const SHOWN = ['payload', 'battery', 'warranty', 'legal'] as const;

export default function BrowseCard({ item }: { item: BrowseItem }) {
  const { bike, checks } = item;
  const brandSlug = bike.brand.toLowerCase().replace(/\s+/g, '-');
  const href = `/bikes/${brandSlug}/${bike.slug}`;
  const { isInShortlist, addToShortlist, removeFromShortlist, shortlist } = useShortlist();
  const inCompare = isInShortlist(bike.slug);
  const compareFull = !inCompare && shortlist.length >= 3;

  return (
    <article className="flex flex-col overflow-hidden rounded-[16px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)]">
      <Link href={href} className="relative block h-[180px] bg-[var(--surface)]" aria-label={`${bike.brand} ${bike.model}`}>
        {bike.images?.[0] && <Image src={bike.images[0]} alt="" fill sizes="(max-width: 768px) 100vw, 320px" className="object-contain p-3" />}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{bike.brand}</span>
            <h2 className="font-display text-[28px]"><Link href={href} className="hover:underline">{bike.model}</Link></h2>
          </div>
          <span className="font-display text-[26px]">${bike.price.toLocaleString('en-US')}</span>
        </div>
        <ul className="flex flex-col gap-1.5 text-sm" aria-label="Checks">
          {SHOWN.map((k) => {
            const c = checks.find((x) => x.key === k);
            if (!c) return null;
            return (
              <li key={k} className="flex items-start gap-2">
                <CheckIcon status={c.status} size={16} />
                <span><strong>{c.label}</strong> {c.value}</span>
              </li>
            );
          })}
        </ul>
        {bike.rangePractical > 0 && <span className="text-[13px] text-[var(--muted)]">Real range about {bike.rangePractical} mi · {bike.weight ? `${bike.weight} lb` : 'weight n/a'}</span>}
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <SaveButton bike={{ slug: bike.slug, brand: bike.brand, model: bike.model, price: bike.price, image: bike.images?.[0], savedAt: '' }} source="browse" className="min-h-10 px-4 text-sm" />
          <button
            type="button"
            aria-pressed={inCompare}
            disabled={compareFull}
            onClick={() => {
              if (inCompare) return removeFromShortlist(bike.slug);
              addToShortlist({ slug: bike.slug, brand: bike.brand, model: bike.model, image: bike.images?.[0] });
              trackBikeAddedToComparison({ brand: bike.brand, model: bike.model, slug: bike.slug });
            }}
            className={`press inline-flex min-h-10 items-center rounded-full border-2 border-[var(--asphalt)] px-4 text-sm font-semibold disabled:opacity-40 ${inCompare ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : ''}`}
            title={compareFull ? 'You can compare up to 3 bikes' : undefined}
          >
            {inCompare ? 'In compare' : 'Compare'}
          </button>
        </div>
      </div>
    </article>
  );
}
