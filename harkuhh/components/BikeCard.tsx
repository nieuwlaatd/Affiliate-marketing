'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useShortlist } from '@/lib/shortlist-context';
import { trackBikeAddedToComparison } from '@/lib/analytics';
import { EBike, FilterState } from '@/lib/types';
import { Icon, RouteBike } from './Icon';

interface BikeCardProps {
  bike: EBike;
  compact?: boolean;
  userHeight?: number;
  activeFilters?: FilterState;
}

const motorTypeLabels: Record<string, string> = {
  'mid-drive': 'Mid-drive',
  'front-hub': 'Front hub',
  'rear-hub': 'Rear hub',
};

const usageLabels: Record<string, string> = {
  'commuting': 'Commuting',
  'recreation': 'Recreation',
  'sport': 'Sport',
  'cargo': 'Cargo',
  'off-road': 'Off-road',
};

export default function BikeCard({ bike, compact = false, userHeight, activeFilters }: BikeCardProps) {
  const brandSlug = bike.brand.toLowerCase().replace(/\s+/g, '-');
  const { isInShortlist, addToShortlist, removeFromShortlist } = useShortlist();
  const selected = isInShortlist(bike.slug);

  const toggleShortlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (selected) {
      removeFromShortlist(bike.slug);
    } else {
      addToShortlist({
        slug: bike.slug,
        brand: bike.brand,
        model: bike.model,
        image: bike.images?.[0]
      });
      trackBikeAddedToComparison({ brand: bike.brand, model: bike.model, slug: bike.slug });
    }
  };
  
  // Build query string from active filters
  const buildFilterQuery = () => {
    if (!activeFilters) return '';
    const params = new URLSearchParams();
    if (activeFilters.priceRange[1] < 5000) params.set('budget', String(activeFilters.priceRange[1]));
    if (activeFilters.suitableFor.length > 0) params.set('purpose', activeFilters.suitableFor.join(','));
    if (activeFilters.terrain) params.set('terrain', activeFilters.terrain);
    if (activeFilters.riderHeight) params.set('height', String(activeFilters.riderHeight));
    if (activeFilters.frameTypes.length > 0) params.set('frame', activeFilters.frameTypes.join(','));
    if (activeFilters.minRange > 0) params.set('range', String(activeFilters.minRange));
    if (activeFilters.foldable) params.set('foldable', '1');
    if (activeFilters.removableBattery) params.set('removableBattery', '1');
    if (activeFilters.maxBikeWeight) params.set('maxWeight', String(activeFilters.maxBikeWeight));
    if (activeFilters.motorTypes.length > 0) params.set('motor', activeFilters.motorTypes.join(','));
    if (activeFilters.heightRanges.length > 0) params.set('heightRanges', activeFilters.heightRanges.join(','));
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  };

  const href = `/bikes/${brandSlug}/${bike.slug}${buildFilterQuery()}`;

  const isFit = userHeight && bike.minRiderHeight && bike.maxRiderHeight 
    ? (userHeight >= bike.minRiderHeight && userHeight <= bike.maxRiderHeight)
    : null;

  return (
    <Link href={href} className="group block bg-[var(--card-bg)] rounded-[16px] border-2 border-[var(--asphalt)] overflow-hidden transition-shadow hover:shadow-[var(--lift-shadow)]">
      {/* Image placeholder or realistic image */}
      <div className="aspect-[4/3] bg-gradient-to-br from-[var(--surface)] to-[var(--background)] flex items-center justify-center relative overflow-hidden">
        {bike.images && bike.images.length > 0 ? (
          <Image 
            src={bike.images[0]} 
            alt={`${bike.brand} ${bike.model} electric bike`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <span className="opacity-40"><RouteBike width={88} height={60} /></span>
        )}
        <div className="absolute top-3 right-3 bg-[var(--card-bg)] px-3 py-1 rounded-full shadow-md">
          <span className="text-sm font-bold text-[var(--foreground)]">${bike.price.toLocaleString('en-US')}</span>
        </div>
        <div className="absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-bordeaux)' }}>
          {bike.scoreOverall}
        </div>
        
        {isFit && (
          <div className="absolute bottom-3 left-3 bg-[var(--card-bg)]/90 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm border border-[var(--accent)] flex items-center gap-1.5">
            <Icon name="check" size={12} style={{ color: 'var(--highway)' }} />
            <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-wider">Fits you</span>
          </div>
        )}

        {/* Shortlist Toggle Button */}
        <button 
          onClick={toggleShortlist}
          title={selected ? "Remove from comparison" : "Add to comparison"}
          aria-label={selected ? `Remove ${bike.brand} ${bike.model} from comparison` : `Add ${bike.brand} ${bike.model} to comparison`}
          aria-pressed={selected}
          className={`press tap-target absolute bottom-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md ${
            selected 
              ? 'bg-[var(--accent)] text-[var(--on-bordeaux)]'
              : 'bg-[var(--card-bg)]/90 text-[var(--muted)] hover:text-[var(--accent)] hover:bg-[var(--card-bg)]'
          }`}
        >
          <span className="icon-swap" data-on={selected || undefined}>
            <Icon name="plus" size={16} className="swap-off" />
            <Icon name="check" size={16} className="swap-on" />
          </span>
        </button>
      </div>

      <div className="p-4">
        <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">{bike.brand}</p>
        <h3 className="text-base font-bold text-[var(--foreground)] mt-0.5 group-hover:underline">{bike.model}</h3>

        {!compact && (
          <>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-[var(--muted)]">
              <span>{motorTypeLabels[bike.motorType]}</span>
              <span>~{bike.rangePractical} mi</span>
              <span>{bike.weight} lbs</span>
              {bike.maxSpeedMph && <span>{bike.maxSpeedMph} mph</span>}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {bike.bikeClass && (
                <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-bordeaux)' }}>
                  {bike.bikeClass.replace('-', ' ').replace('class ', 'C')}
                </span>
              )}
              {bike.hasThrottle && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--gold-soft)] text-[var(--foreground)] border border-[var(--gold)]" style={{ borderColor: 'var(--gold)' }}>
                  Throttle
                </span>
              )}
              {bike.hasSuspension && bike.hasSuspension !== 'none' && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--muted)] border border-[var(--border)]">
                  {bike.hasSuspension === 'full' ? 'Full susp.' : 'Front susp.'}
                </span>
              )}
              {bike.suitableFor.slice(0, 2).map(use => (
                <span key={use} className="text-xs px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--accent)] border border-[var(--border)]">
                  {usageLabels[use]}
                </span>
              ))}
            </div>

            {/* Dimensions Preview */}
            {(bike.minRiderHeight || bike.dimensions) && (
              <div className="mt-4 pt-3 border-t border-[var(--border)] grid grid-cols-2 gap-2 text-[10px]">
                {bike.minRiderHeight && (
                  <div className="flex flex-col">
                    <span className="text-[var(--muted)] opacity-70 uppercase font-bold">Rider height</span>
                    <span className="text-[var(--foreground)] font-medium">{bike.minRiderHeight}&quot; - {bike.maxRiderHeight}&quot;</span>
                  </div>
                )}
                {bike.dimensions?.standoverHeight && (
                  <div className="flex flex-col">
                    <span className="text-[var(--muted)] opacity-70 uppercase font-bold">Standover</span>
                    <span className="text-[var(--foreground)] font-medium">{bike.dimensions.standoverHeight}&quot;</span>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Link>
  );
}
