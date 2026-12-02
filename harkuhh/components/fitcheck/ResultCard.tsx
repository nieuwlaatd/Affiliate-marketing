import Image from 'next/image';
import Link from 'next/link';
import AffiliateLink from '@/components/AffiliateLink';
import SaveButton from '@/components/SaveButton';
import { toSavedBike } from '@/lib/saved';
import type { Match } from '@/lib/fit';
import CheckIcon from './CheckIcon';
import DealerNearYou from '@/components/DealerNearYou';
import { Icon } from '@/components/Icon';

const ROAD_SCALE = 80; // miles shown on the range road

export default function ResultCard({ match, rank, distance, stateName }: { match: Match; rank: number; distance?: number; stateName?: string }) {
  const { bike, checks, why } = match;
  const brandSlug = bike.brand.toLowerCase().replace(/\s+/g, '-');
  const range = bike.rangePractical || 0;
  const badge = rank === 1 ? 'Best fit for you' : checks.some((c) => c.status === 'warn') ? 'Check before you buy' : 'Good fit';

  return (
    <article className="flex flex-wrap gap-6 rounded-[18px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-5 sm:p-6">
      <div className="flex w-full flex-col gap-3 sm:w-[260px] sm:flex-none">
        <div className="relative h-[200px] overflow-hidden rounded-[14px] bg-[var(--surface)]">
          <span className="font-display absolute left-4 top-3 z-10 text-[56px] text-[var(--foreground)]">#{rank}</span>
          {bike.images?.[0] && (
            <Image src={bike.images[0]} alt={`${bike.brand} ${bike.model}`} fill sizes="260px" className="object-contain p-4 pt-12" />
          )}
        </div>
        <span
          className={`self-start rounded-full px-3.5 py-2 text-[13px] font-bold ${
            rank === 1
              ? 'bg-[var(--foreground)] text-[var(--background)]'
              : badge === 'Check before you buy'
                ? 'border-2 border-[var(--heads-up)] bg-[var(--card-bg)] text-[var(--foreground)]'
                : 'bg-[var(--surface)] text-[var(--foreground)]'
          }`}
        >
          {badge}
        </span>
      </div>

      <div className="flex min-w-0 flex-[999_1_420px] flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2.5">
          <div>
            <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{bike.brand}</span>
            <h2 className="font-display mt-0.5 text-[40px]">{bike.model}</h2>
          </div>
          <span className="font-display text-[38px]">${bike.price.toLocaleString('en-US')}</span>
        </div>

        <p className="rounded-[12px] bg-[var(--background)] px-4 py-3.5 text-base leading-relaxed">
          <strong>Why it fits you:</strong> {why}
        </p>

        <ul className="grid gap-x-5 gap-y-1 sm:grid-cols-2">
          {checks.map((c) => (
            <li key={c.key} className="flex items-start gap-2.5 border-b border-[var(--border)] py-2">
              <CheckIcon status={c.status} />
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px]"><strong>{c.label}</strong> {c.value}</span>
                {c.source && <span className="text-xs text-[var(--muted)]">{c.source}</span>}
              </span>
            </li>
          ))}
        </ul>

        <DealerNearYou brand={bike.brand} stateName={stateName} />

        {range > 0 && (
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-[13px] text-[var(--muted)]">
              <span><strong className="text-[var(--foreground)]">Real range about {range} mi</strong> (brand claims {bike.rangeManufacturer || 'n/a'})</span>
              {distance ? <span>Your ride: {distance} mi</span> : null}
            </div>
            <div className="relative h-[18px] overflow-hidden rounded-full bg-[var(--surface)]" aria-hidden="true">
              <div className="road absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(100, (range / ROAD_SCALE) * 100)}%` }} />
              {distance ? <div className="absolute inset-y-0 w-1 bg-[var(--heads-up)]" style={{ left: `${Math.min(100, (distance / ROAD_SCALE) * 100)}%` }} /> : null}
            </div>
            <div className="flex justify-between text-[11px] text-[var(--muted)]" aria-hidden="true">
              <span>0</span><span>20</span><span>40</span><span>60</span><span>80 mi</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <AffiliateLink
            href={bike.affiliateUrl}
            brand={bike.brand}
            model={bike.model}
            slug={bike.slug}
            price={bike.price}
            network={bike.affiliateNetwork} tagged={bike.affiliateTagged}
            cta="check_price"
            source={`fitcheck_rank_${rank}`}
            // DESIGN.md 4A: alleen #1 krijgt de gele CTA; #2 en #3 dezelfde actie op niveau 2.
            className={
              rank === 1
                ? 'cta-primary inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--cta)] px-5 text-[15px] font-bold text-[var(--cta-ink)]'
                : 'press inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--foreground)] bg-[var(--foreground)] px-5 text-[15px] font-bold text-[var(--background)]'
            }
          >
            Check price at {bike.brand}
            <Icon name="external" size={18} />
          </AffiliateLink>
          <SaveButton bike={toSavedBike(bike)} source={`fitcheck_rank_${rank}`} />
          <Link
            href={`/bikes/${brandSlug}/${bike.slug}`}
            className="press inline-flex min-h-12 items-center rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-5 text-[15px] font-semibold hover:bg-[var(--asphalt)] hover:text-[var(--on-asphalt)]"
          >
            Full profile
          </Link>
        </div>
      </div>
    </article>
  );
}
