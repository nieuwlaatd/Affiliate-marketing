import Image from 'next/image';
import Link from 'next/link';
import type { EBike } from '@/lib/types';
import { computeChecks } from '@/lib/fit';
import CheckIcon from '@/components/fitcheck/CheckIcon';
import { Icon, RouteBike } from '@/components/Icon';

const SAFETY_MARGIN = 1.1; // zelfde marge als lib/fit.ts

/**
 * The home page "Example result": a real bike from the catalog, never a mock.
 * Picked by highest payload among ENGWE bikes with an affiliate link (heavy
 * riders are the strongest guide on the site), else the highest payload overall.
 */
export function pickExampleBike(bikes: EBike[]): EBike | undefined {
  const live = bikes.filter((b) => b.available !== false && b.price > 0 && !!b.affiliateUrl);
  const engwe = live.filter((b) => /engwe/i.test(b.brand));
  const pool = engwe.length ? engwe : live;
  return [...pool].sort((a, b) => (b.maxWeight || 0) - (a.maxWeight || 0) || a.price - b.price)[0];
}

export default function ExampleResult({ bike }: { bike?: EBike }) {
  if (!bike) {
    return (
      <section aria-label="What a result looks like" className="flex min-h-[400px] flex-col justify-center gap-4 rounded-[20px] bg-[var(--surface)] p-7">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Example result</span>
        <span className="opacity-40"><RouteBike width={132} height={88} /></span>
        <p className="text-[17px]">Answer 3 questions and you get 3 bikes like this, each with its checks and sources.</p>
      </section>
    );
  }

  // Zonder rijder: de checks zoals ze op de fiets zelf staan. Onbekend blijft "Not verified yet".
  const checks = computeChecks(bike, {});
  const brandSlug = bike.brand.toLowerCase().replace(/\s+/g, '-');
  const href = `/bikes/${brandSlug}/${bike.slug}`;
  const maxRider = bike.maxWeight ? Math.floor(bike.maxWeight / SAFETY_MARGIN) : undefined;

  return (
    <section aria-labelledby="example-title" className="flex flex-col gap-4 rounded-[20px] bg-[var(--surface)] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Example result · a real bike we list</span>
        <span className="rounded-full bg-[var(--asphalt)] px-3 py-1.5 text-xs font-bold text-[var(--on-asphalt)]">{/engwe/i.test(bike.brand) ? `Top payload of the ${bike.brand} bikes we list` : 'Top payload of the bikes we list'}</span>
      </div>

      <div className="flex flex-col gap-4 rounded-[16px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-4 sm:p-5">
        <div className="flex gap-4">
          <div className="relative h-[110px] w-[140px] flex-none overflow-hidden rounded-[12px] bg-[var(--surface)]">
            {bike.images?.[0] ? (
              <Image src={bike.images[0]} alt={`${bike.brand} ${bike.model}`} fill sizes="140px" className="object-contain p-2" />
            ) : (
              <span className="grid h-full place-items-center opacity-50"><RouteBike /></span>
            )}
          </div>
          <div className="flex min-w-0 flex-col justify-center gap-1">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{bike.brand}</span>
            <h2 id="example-title" className="font-display text-[34px]">{bike.model}</h2>
            <span className="font-display text-[28px]">${bike.price.toLocaleString('en-US')}</span>
          </div>
        </div>

        <p className="rounded-[12px] bg-[var(--background)] px-4 py-3 text-[15px] leading-relaxed">
          <strong>Why it fits a heavy rider:</strong>{' '}
          {bike.maxWeight && maxRider
            ? <>rated for {bike.maxWeight} lb. With our 10% safety margin that covers a rider plus gear up to {maxRider} lb.</>
            : <>payload not verified yet, so we would not put it in your top 3.</>}
          {bike.rangePractical ? <> About {bike.rangePractical} miles of real-world range{bike.rangeManufacturer ? ` (the brand claims ${bike.rangeManufacturer})` : ''}.</> : null}
        </p>

        <ul className="grid gap-x-4 sm:grid-cols-2" aria-label="Checks">
          {checks.map((c) => (
            <li key={c.key} className="flex items-start gap-2 border-b border-[var(--border)] py-1.5 text-[14px]">
              <CheckIcon status={c.status} size={18} />
              <span><strong>{c.label}</strong> {c.status === 'unknown' ? 'Not verified yet' : c.value}</span>
            </li>
          ))}
        </ul>

        <Link
          href={href}
          className="press inline-flex min-h-12 items-center gap-2 self-start rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-5 text-[15px] font-semibold hover:bg-[var(--asphalt)] hover:text-[var(--on-asphalt)]"
        >
          See all checks and sources
          <Icon name="arrow-right" size={18} />
        </Link>
      </div>
      <p className="text-[13px] leading-relaxed text-[var(--muted)]">
        Specs from {bike.brand}&apos;s published sheet. Your own Fit Check puts your weight, height and state into every check.
      </p>
    </section>
  );
}
