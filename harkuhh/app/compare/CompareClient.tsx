'use client';

import { useState, useMemo, useEffect } from 'react';
import type { StateRule } from '@/lib/ride';
import { useRide } from '@/lib/ride-context';
import { computeChecks } from '@/lib/fit';
import CheckIcon from '@/components/fitcheck/CheckIcon';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useShortlist } from '@/lib/shortlist-context';
import { EBike } from '@/lib/types';
import AffiliateLink from '@/components/AffiliateLink';
import { Icon } from '@/components/Icon';
import { haptic } from '@/lib/haptics';
import { trackBikeAddedToComparison } from '@/lib/analytics';

const motorLabels: Record<string, string> = { 'mid-drive': 'Mid-drive', 'front-hub': 'Front hub', 'rear-hub': 'Rear hub' };
const frameLabels: Record<string, string> = { 'step-through': 'Step-through', 'step-over': 'Step-over', 'sport': 'Sport' };
const usageLabels: Record<string, string> = { 'commuting': 'Commuting', 'recreation': 'Recreation', 'sport': 'Sport', 'cargo': 'Cargo', 'off-road': 'Off-road' };
const gearLabels: Record<string, string> = { 'derailleur': 'Derailleur', 'internal-hub': 'Internal hub', 'cvt': 'CVT', 'single-speed': 'Single speed' };
const suspensionLabels: Record<string, string> = { 'none': 'None', 'front': 'Front only', 'full': 'Full suspension' };
const classLabels: Record<string, string> = { 'class-1': 'Class 1', 'class-2': 'Class 2', 'class-3': 'Class 3' };

const SpecRow = ({ label, values, bestIdx, cols }: { label: string; values: string[]; bestIdx?: number; cols: number }) => (
  <div className="grid gap-4" style={{ gridTemplateColumns: `140px repeat(${cols}, 1fr)` }}>
    <div className="text-sm text-[var(--muted)] py-2">{label}</div>
    {values.map((val, i) => (
      <div key={i} className="py-2 text-sm font-medium text-[var(--foreground)]">
        {/* Beste waarde: vet met een asfaltrand (groen is alleen voor checks, geel is voor CTA's) */}
        {bestIdx === i ? <span className="rounded-full border-2 border-[var(--foreground)] px-2 py-0.5 font-bold">{val}</span> : val}
      </div>
    ))}
  </div>
);

const SectionHeader = ({ title }: { title: string }) => (
  <>
    <hr className="my-4 border-[var(--border)]" />
    <h3 className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{title}</h3>
  </>
);

export default function CompareClient({ initialBikes, states }: { initialBikes: EBike[]; states: StateRule[] }) {
  const { ride, ready } = useRide();
  const rideState = ready && ride.state ? states.find((s) => s.abbr === ride.state) : undefined;
  const { shortlist, isReady } = useShortlist();
  const searchParams = useSearchParams();
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (isInitialized || !isReady) return;

    const slugs: string[] = [];

    const bikesParam = searchParams.get('bikes');
    if (bikesParam) {
      const paramSlugs = bikesParam.split(',').filter(s => initialBikes.some(b => b.slug === s));
      slugs.push(...paramSlugs);
    }

    for (const item of shortlist) {
      if (!slugs.includes(item.slug) && slugs.length < 3) {
        slugs.push(item.slug);
      }
    }

    if (slugs.length > 0) {
      setSelectedSlugs(slugs.slice(0, 3));
    }
    setIsInitialized(true);
  }, [shortlist, searchParams, initialBikes, isInitialized, isReady]);

  const selectedBikes = useMemo(() =>
    selectedSlugs.map(s => initialBikes.find(b => b.slug === s)).filter(Boolean) as EBike[],
    [selectedSlugs, initialBikes]
  );

  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    const q = searchQuery.toLowerCase();
    return initialBikes.filter(b =>
      !selectedSlugs.includes(b.slug) &&
      (`${b.brand} ${b.model}`.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [searchQuery, selectedSlugs, initialBikes]);

  const popularBikes = useMemo(() =>
    [...initialBikes].sort((a, b) => b.scoreOverall - a.scoreOverall).slice(0, 6),
    [initialBikes]
  );

  const addBike = (slug: string, e?: React.MouseEvent) => {
    if (selectedSlugs.length < 3 && !selectedSlugs.includes(slug)) {
      haptic('tap', e);
      setSelectedSlugs([...selectedSlugs, slug]);
      const b = initialBikes.find((x) => x.slug === slug);
      if (b) trackBikeAddedToComparison({ brand: b.brand, model: b.model, slug: b.slug });
    }
    setSearchQuery('');
  };

  const removeBike = (slug: string) => {
    setSelectedSlugs(selectedSlugs.filter(s => s !== slug));
  };

  const bestValue = (getValue: (b: EBike) => number, higher = true) => {
    if (selectedBikes.length < 2) return -1;
    const values = selectedBikes.map(getValue);
    return higher ? values.indexOf(Math.max(...values)) : values.indexOf(Math.min(...values));
  };

  return (
    <div className="w-full bg-[var(--background)] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Mile 2 · Side by side</span>
        <h1 className="font-display mb-3 mt-2 text-[clamp(48px,6vw,80px)] text-[var(--foreground)]">Compare e-bikes</h1>
        <p className="mb-8 max-w-[640px] text-[17px] leading-relaxed">Pick up to 3. Your checks come first, then the specs, so the differences that matter to you are on top. Commission never changes anything here.</p>

        {/* Search */}
        {selectedSlugs.length < 3 && (
          <div className="relative mb-8 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search an e-bike to add..."
              aria-label="Search an e-bike to add"
              className="min-h-12 w-full rounded-[10px] border-2 border-[var(--border)] bg-[var(--card-bg)] px-4 text-base text-[var(--foreground)] focus:border-[var(--asphalt)]"
            />
            {searchResults.length > 0 && (
              <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-[12px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] shadow-[var(--lift-shadow)]">
                {searchResults.map(bike => (
                  <button
                    key={bike.slug}
                    type="button"
                    onClick={(e) => addBike(bike.slug, e)}
                    className="flex min-h-12 w-full items-center gap-3 border-b border-[var(--border)] px-4 py-2.5 text-left last:border-0 hover:bg-[var(--surface)]"
                  >
                    {bike.images?.[0] && (
                      <div className="relative w-10 h-10 flex-shrink-0">
                        <Image src={bike.images[0]} alt={bike.model} fill className="object-contain" sizes="40px" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="font-medium text-[var(--foreground)]">{bike.brand}</span>{' '}
                      <span className="text-[var(--muted)]">{bike.model}</span>
                      <span className="text-sm text-[var(--muted)] opacity-60 ml-2">${bike.price.toLocaleString('en-US')}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Selected bike chips */}
        {selectedBikes.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {selectedBikes.map(bike => (
              <span key={bike.slug} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--asphalt)] py-1 pl-4 pr-1.5 text-sm font-semibold text-[var(--on-asphalt)]">
                {bike.brand} {bike.model}
                <button type="button" onClick={() => removeBike(bike.slug)} aria-label={`Remove ${bike.brand} ${bike.model} from compare`} className="press tap-target grid h-7 w-7 place-items-center rounded-full hover:bg-[var(--asphalt-hover)]">
                  <Icon name="close" size={14} strokeWidth={3} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Empty state with popular bikes */}
        {selectedBikes.length === 0 && (
          <div className="rounded-[18px] bg-[var(--card-bg)] py-10 text-center">
            <p className="mb-2 text-lg font-bold">Pick a bike to start</p>
            <p className="mb-8 px-4 text-[15px] text-[var(--muted)]">Search above, or start with one of these. Bikes you add from Browse land here too.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl mx-auto px-6">
              {popularBikes.map(b => (
                <button
                  key={b.slug}
                  type="button"
                  onClick={(e) => addBike(b.slug, e)}
                  className="option flex flex-col items-center gap-2 rounded-[14px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-4"
                >
                  {b.images?.[0] && (
                    <div className="relative w-20 h-16">
                      <Image src={b.images[0]} alt={b.model} fill className="object-contain" sizes="80px" />
                    </div>
                  )}
                  <div className="text-center">
                    <p className="text-xs text-[var(--muted)] opacity-70 uppercase tracking-wide">{b.brand}</p>
                    <p className="text-sm font-bold text-[var(--foreground)] leading-tight">{b.model}</p>
                    <p className="text-xs font-semibold text-[var(--muted)] mt-0.5">${b.price.toLocaleString('en-US')}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Comparison table — show even with 1 bike selected */}
        {selectedBikes.length >= 1 && (
          <div className="overflow-x-auto rounded-[18px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-4 sm:p-6">
            {/* Bike headers */}
            <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: `140px repeat(${selectedBikes.length}, 1fr)` }}>
              <div></div>
              {selectedBikes.map(bike => (
                <div key={bike.slug} className="text-center flex flex-col items-center">
                  {bike.images?.[0] && (
                    <div className="relative w-28 h-28 mb-3">
                      <Image src={bike.images[0]} alt={bike.model} fill className="object-contain" sizes="112px" />
                    </div>
                  )}
                  <p className="text-xs text-[var(--muted)] opacity-70 uppercase tracking-wide">{bike.brand}</p>
                  <h3 className="font-display text-[26px] text-[var(--foreground)]">{bike.model}</h3>
                  <p className="font-display mt-1 text-[24px] text-[var(--foreground)]">${bike.price.toLocaleString('en-US')}</p>
                </div>
              ))}
            </div>

            <hr className="my-4 border-[var(--border)]" />

            {/* Checks for your ride: same checks as the Fit Check */}
            <h3 className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Checks for your ride</h3>
            {(() => {
              const perBike = selectedBikes.map((b) => computeChecks(b, ready ? ride : {}, rideState));
              return perBike[0].map((c0, row) => (
                <div key={c0.key} className="grid gap-4 border-b border-[var(--border)] py-2.5" style={{ gridTemplateColumns: `140px repeat(${selectedBikes.length}, 1fr)` }}>
                  <span className="text-sm font-semibold text-[var(--foreground)]">{c0.label}</span>
                  {perBike.map((checks, i) => (
                    <span key={selectedBikes[i].slug} className="flex items-start justify-center gap-1.5 text-center text-sm">
                      <CheckIcon status={checks[row].status} size={16} />
                      <span>{checks[row].value}</span>
                    </span>
                  ))}
                </div>
              ));
            })()}
            <hr className="my-4 border-[var(--border)]" />
            {/* Scores */}
            <h3 className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">Scores from the spec sheet</h3>
            <SpecRow cols={selectedBikes.length} label="Overall score" values={selectedBikes.map(b => `${b.scoreOverall}/10`)} bestIdx={bestValue(b => b.scoreOverall)} />
            <SpecRow cols={selectedBikes.length} label="Value" values={selectedBikes.map(b => `${b.scoreValue}/10`)} bestIdx={bestValue(b => b.scoreValue)} />
            <SpecRow cols={selectedBikes.length} label="Range" values={selectedBikes.map(b => `${b.scoreRange}/10`)} bestIdx={bestValue(b => b.scoreRange)} />
            <SpecRow cols={selectedBikes.length} label="Power" values={selectedBikes.map(b => `${b.scorePower}/10`)} bestIdx={bestValue(b => b.scorePower)} />
            <SpecRow cols={selectedBikes.length} label="Comfort" values={selectedBikes.map(b => `${b.scoreComfort}/10`)} bestIdx={bestValue(b => b.scoreComfort)} />
            <SpecRow cols={selectedBikes.length} label="Build quality" values={selectedBikes.map(b => `${b.scoreBuildQuality}/10`)} bestIdx={bestValue(b => b.scoreBuildQuality)} />
            <SpecRow cols={selectedBikes.length} label="Versatility" values={selectedBikes.map(b => `${b.scoreVersatility}/10`)} bestIdx={bestValue(b => b.scoreVersatility)} />

            {/* Motor */}
            <SectionHeader title="Motor" />
            <SpecRow cols={selectedBikes.length} label="Type" values={selectedBikes.map(b => motorLabels[b.motorType] || b.motorType)} />
            {selectedBikes.some(b => b.motorBrand) && (
              <SpecRow cols={selectedBikes.length} label="Brand" values={selectedBikes.map(b => b.motorBrand || '—')} />
            )}
            <SpecRow cols={selectedBikes.length} label="Torque" values={selectedBikes.map(b => `${b.torque} Nm`)} bestIdx={bestValue(b => b.torque)} />
            <SpecRow cols={selectedBikes.length} label="Assist levels" values={selectedBikes.map(b => `${b.supportLevels}`)} />

            {/* Performance */}
            <SectionHeader title="Performance" />
            <SpecRow cols={selectedBikes.length} label="Top speed" values={selectedBikes.map(b => b.maxSpeedMph ? `${b.maxSpeedMph} mph` : '—')} bestIdx={bestValue(b => b.maxSpeedMph || 0)} />
            <SpecRow cols={selectedBikes.length} label="Bike class" values={selectedBikes.map(b => b.bikeClass ? classLabels[b.bikeClass] || b.bikeClass : '—')} />
            <SpecRow cols={selectedBikes.length} label="Has throttle" values={selectedBikes.map(b => b.hasThrottle ? 'Yes' : 'No')} />

            {/* Battery */}
            <SectionHeader title="Battery" />
            <SpecRow cols={selectedBikes.length} label="Capacity" values={selectedBikes.map(b => `${b.batteryCapacity} Ah`)} bestIdx={bestValue(b => b.batteryCapacity)} />
            <SpecRow cols={selectedBikes.length} label="Range (real-world)" values={selectedBikes.map(b => `~${b.rangePractical} mi`)} bestIdx={bestValue(b => b.rangePractical)} />
            <SpecRow cols={selectedBikes.length} label="Charge time" values={selectedBikes.map(b => `${b.chargeTime} hrs`)} bestIdx={bestValue(b => b.chargeTime, false)} />
            <SpecRow cols={selectedBikes.length} label="Removable" values={selectedBikes.map(b => b.batteryRemovable ? 'Yes' : 'No')} />

            {/* Frame & Dimensions */}
            <SectionHeader title="Frame & Dimensions" />
            <SpecRow cols={selectedBikes.length} label="Frame type" values={selectedBikes.map(b => frameLabels[b.frameType] || b.frameType)} />
            <SpecRow cols={selectedBikes.length} label="Frame material" values={selectedBikes.map(b => b.frameMaterial)} />
            <SpecRow cols={selectedBikes.length} label="Weight" values={selectedBikes.map(b => `${b.weight} lbs`)} bestIdx={bestValue(b => b.weight, false)} />
            <SpecRow cols={selectedBikes.length} label="Max. payload" values={selectedBikes.map(b => `${b.maxWeight} lbs`)} bestIdx={bestValue(b => b.maxWeight)} />
            <SpecRow cols={selectedBikes.length} label="Wheel size" values={selectedBikes.map(b => `${b.wheelSize}″`)} />
            <SpecRow cols={selectedBikes.length} label="Rider height" values={selectedBikes.map(b =>
              b.minRiderHeight && b.maxRiderHeight ? `${b.minRiderHeight}″ – ${b.maxRiderHeight}″` : '—'
            )} />

            {/* Drivetrain */}
            <SectionHeader title="Drivetrain" />
            <SpecRow cols={selectedBikes.length} label="Gear type" values={selectedBikes.map(b => gearLabels[b.gearType] || b.gearType)} />
            <SpecRow cols={selectedBikes.length} label="Gear count" values={selectedBikes.map(b => `${b.gearCount}-speed`)} bestIdx={bestValue(b => b.gearCount)} />
            <SpecRow cols={selectedBikes.length} label="Gear brand" values={selectedBikes.map(b => b.gearBrand)} />

            {/* Comfort & Handling */}
            <SectionHeader title="Comfort & Handling" />
            <SpecRow cols={selectedBikes.length} label="Suspension" values={selectedBikes.map(b => b.hasSuspension ? suspensionLabels[b.hasSuspension] || b.hasSuspension : '—')} />
            {selectedBikes.some(b => b.warrantyYears) && (
              <SpecRow cols={selectedBikes.length} label="Warranty" values={selectedBikes.map(b => b.warrantyYears ? `${b.warrantyYears} yr${b.warrantyYears > 1 ? 's' : ''}` : '—')} bestIdx={bestValue(b => b.warrantyYears || 0)} />
            )}

            {/* Good for */}
            <SectionHeader title="Good for" />
            <div className="grid gap-4" style={{ gridTemplateColumns: `140px repeat(${selectedBikes.length}, 1fr)` }}>
              <div></div>
              {selectedBikes.map(bike => (
                <div key={bike.slug} className="flex flex-wrap gap-1">
                  {bike.suitableFor.map(use => (
                    <span key={use} className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground)]">
                      {usageLabels[use] || use}
                    </span>
                  ))}
                </div>
              ))}
            </div>

            {/* CTAs: 2 tot 3 dezelfde acties naast elkaar, geen #1, dus allemaal niveau 2 (DESIGN.md 4A) */}
            <hr className="my-6 border-[var(--border)]" />
            <div className="grid gap-4" style={{ gridTemplateColumns: `140px repeat(${selectedBikes.length}, 1fr)` }}>
              <div></div>
              {selectedBikes.map(bike => (
                <div key={bike.slug} className="flex flex-col gap-2">
                  <AffiliateLink href={bike.affiliateUrl} brand={bike.brand} model={bike.model} slug={bike.slug} price={bike.price} network={bike.affiliateNetwork} cta="check_price" source="compare" className="press inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border-2 border-[var(--foreground)] bg-[var(--foreground)] px-4 text-sm font-bold text-[var(--background)]">
                    Check price <Icon name="external" size={16} />
                  </AffiliateLink>
                  <Link href={`/bikes/${bike.brand.toLowerCase().replace(/\s+/g, '-')}/${bike.slug}`} className="press inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[var(--asphalt)] bg-[var(--card-bg)] px-4 text-sm font-semibold hover:bg-[var(--asphalt)] hover:text-[var(--on-asphalt)]">
                    Bike details
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
