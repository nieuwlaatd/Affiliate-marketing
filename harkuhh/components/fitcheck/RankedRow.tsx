import Image from 'next/image';
import Link from 'next/link';
import SaveButton from '@/components/SaveButton';
import CompareButton from '@/components/CompareButton';
import { toSavedBike } from '@/lib/saved';
import type { Match } from '@/lib/fit';
import CheckIcon from './CheckIcon';

// De checks die het meest beslissen; de rest staat op het profiel.
const KEY_CHECKS = ['payload', 'battery', 'legal'] as const;

/**
 * Compacte rij voor plek 4 en verder in de Fit Check-resultaten. Zelfde score en
 * checks als de grote ResultCard, maar zonder prijs-CTA: geel blijft bij kaart #1 (DESIGN.md 4A).
 */
export default function RankedRow({ match, rank }: { match: Match; rank: number }) {
  const { bike, checks } = match;
  const href = `/bikes/${bike.brand.toLowerCase().replace(/\s+/g, '-')}/${bike.slug}`;

  // Telefoon: rang, foto en naam op een regel, checks en knoppen eronder over de volle breedte.
  // Vanaf sm: rang en foto links, alles in de rechterkolom.
  return (
    <li className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-x-3 gap-y-2.5 rounded-[14px] border-2 border-[var(--border)] bg-[var(--card-bg)] p-3 sm:gap-x-4 sm:p-4">
      <span className="font-display w-9 pt-0.5 text-[26px] leading-none sm:row-span-3 sm:w-12 sm:text-[32px]">#{rank}</span>
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative h-[60px] w-[80px] self-start overflow-hidden rounded-[10px] bg-[var(--surface)] sm:row-span-3 sm:h-[84px] sm:w-[120px]"
      >
        {bike.images?.[0] && <Image src={bike.images[0]} alt="" fill sizes="120px" className="object-contain p-1.5" />}
      </Link>

      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{bike.brand}</span>
          <h3 className="font-display text-[24px] leading-tight">
            <Link href={href} className="hover:underline">{bike.model}</Link>
          </h3>
        </div>
        <span className="font-display text-[24px]">${bike.price.toLocaleString('en-US')}</span>
      </div>

      <ul className="col-span-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] sm:col-span-1 sm:col-start-3" aria-label="Key checks">
          {KEY_CHECKS.map((k) => {
          const c = checks.find((x) => x.key === k);
          if (!c) return null;
          return (
            <li key={k} className="flex items-start gap-1.5">
              <CheckIcon status={c.status} size={16} />
              <span><strong>{c.label}</strong> {c.value}</span>
            </li>
          );
        })}
        <li className="text-[var(--muted)]">
          {bike.rangePractical > 0 ? `Real range about ${bike.rangePractical} mi` : 'Real range not known yet'}
        </li>
      </ul>

      <div className="col-span-3 flex flex-wrap items-center gap-2 sm:col-span-1 sm:col-start-3">
        <SaveButton bike={toSavedBike(bike)} source={`fitcheck_rank_${rank}`} className="px-4" />
        <CompareButton bike={{ slug: bike.slug, brand: bike.brand, model: bike.model, image: bike.images?.[0] }} className="min-h-12 px-4 text-[15px]" />
        <Link href={href} className="link-signal inline-flex min-h-12 items-center px-1 text-[15px] font-semibold">
          Full profile
        </Link>
      </div>
    </li>
  );
}
