/**
 * Browse bikes (/bikes): filters live in the URL so the left rail and the page
 * share them, and a filtered list can be bookmarked or shared. "Your ride" is
 * the base filter unless the visitor switches it off (ride=off).
 */
import type { EBike } from './types';
import type { RideProfile, StateRule } from './ride';
import { passesRide, rankByFit, scoreBike, type Check } from './fit';
import { BUY_CHANNELS, matchesChannel, reachableIn, type BuyChannel, type BuyInfo } from './buy';

export type SortKey = 'fit' | 'price-asc' | 'price-desc' | 'range' | 'weight';

export interface BrowseFilters {
  useRide: boolean;
  brands: string[];
  frame?: 'step-through' | 'step-over';
  classes: string[];
  throttle: boolean;
  motor?: 'mid-drive' | 'hub';
  minRange?: number;
  maxPrice?: number;
  maxBikeWeight?: number;
  /** Where to buy: a bike matches when its brand sells through any of these. */
  buy: BuyChannel[];
  sort: SortKey;
}

const num = (v: string | null) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n > 0 ? n : undefined;
};

export function parseBrowse(sp: URLSearchParams): BrowseFilters {
  const frame = sp.get('frame');
  const motor = sp.get('motor');
  const sort = sp.get('sort');
  return {
    useRide: sp.get('ride') !== 'off',
    brands: (sp.get('brand') ?? '').split(',').filter(Boolean),
    frame: frame === 'step-through' || frame === 'step-over' ? frame : undefined,
    classes: (sp.get('class') ?? '').split(',').filter((c) => ['class-1', 'class-2', 'class-3'].includes(c)),
    throttle: sp.get('throttle') === '1',
    motor: motor === 'mid-drive' || motor === 'hub' ? motor : undefined,
    minRange: num(sp.get('range')),
    maxPrice: num(sp.get('maxprice')),
    maxBikeWeight: num(sp.get('maxweight')),
    buy: (sp.get('buy') ?? '').split(',').filter((c): c is BuyChannel => BUY_CHANNELS.some((x) => x.id === c)),
    sort: (['fit', 'price-asc', 'price-desc', 'range', 'weight'] as const).includes(sort as SortKey) ? (sort as SortKey) : 'fit',
  };
}

export function toQuery(f: BrowseFilters): string {
  const q = new URLSearchParams();
  if (!f.useRide) q.set('ride', 'off');
  if (f.brands.length) q.set('brand', f.brands.join(','));
  if (f.frame) q.set('frame', f.frame);
  if (f.classes.length) q.set('class', f.classes.join(','));
  if (f.throttle) q.set('throttle', '1');
  if (f.motor) q.set('motor', f.motor);
  if (f.minRange) q.set('range', String(f.minRange));
  if (f.maxPrice) q.set('maxprice', String(f.maxPrice));
  if (f.maxBikeWeight) q.set('maxweight', String(f.maxBikeWeight));
  if (f.buy.length) q.set('buy', f.buy.join(','));
  if (f.sort !== 'fit') q.set('sort', f.sort);
  return q.toString();
}

export function activeFilterCount(f: BrowseFilters): number {
  return f.brands.length + f.classes.length + f.buy.length + [f.frame, f.throttle || undefined, f.motor, f.minRange, f.maxPrice, f.maxBikeWeight].filter(Boolean).length;
}

export interface BrowseItem {
  bike: EBike;
  score: number;
  checks: Check[];
  buy?: BuyInfo;
}

export function applyBrowse(
  bikes: EBike[],
  f: BrowseFilters,
  ride: RideProfile,
  states: StateRule[],
  buyMap: Record<string, BuyInfo> = {},
): BrowseItem[] {
  const state = ride.state ? states.find((s) => s.abbr === ride.state) : undefined;
  // Waar de bezoeker woont, telt voor levering naar huis (Alaska en Hawaii).
  const homeState = f.useRide ? ride.state : undefined;
  // Dezelfde harde regels als de Fit Check (lib/fit.ts passesRide): budget met ondergrens,
  // payload met SAFETY_MARGIN, onbekend draagvermogen valt af als het gewicht bekend is.
  // De eigen Browse-filters (frame, throttle, maxPrice) gaan voor de antwoorden uit de Fit Check.
  const throttle = f.throttle || (f.useRide && ride.throttle === 'yes');
  const gateRide: RideProfile = {
    ...(f.useRide ? { budget: ride.budget, weightLb: ride.weightLb } : {}),
    frame: f.frame ?? (f.useRide ? ride.frame : undefined),
    throttle: throttle ? 'yes' : undefined,
  };

  const list = bikes.filter((b) => {
    if (!passesRide(b, gateRide, { maxPrice: f.maxPrice }).pass) return false;
    if (f.brands.length && !f.brands.includes(b.brand)) return false;
    if (f.classes.length && (!b.bikeClass || !f.classes.includes(b.bikeClass))) return false;
    if (f.motor === 'mid-drive' && b.motorType !== 'mid-drive') return false;
    if (f.motor === 'hub' && b.motorType === 'mid-drive') return false;
    if (f.minRange && (b.rangePractical || 0) < f.minRange) return false;
    if (f.maxBikeWeight && (!b.weight || b.weight > f.maxBikeWeight)) return false;
    const buy = buyMap[b.brand];
    if (f.buy.length && !f.buy.some((c) => matchesChannel(buy, c, homeState))) return false;
    if (!reachableIn(buy, homeState)) return false;
    return true;
  });

  const rideForScore = f.useRide ? ride : {};
  const items = list.map((bike) => ({ bike, buy: buyMap[bike.brand], ...scoreBike(bike, rideForScore, f.useRide ? state : undefined) }));
  if (f.sort === 'fit') return rankByFit(items); // zelfde volgorde als de Fit Check
  const by: Record<Exclude<SortKey, 'fit'>, (a: BrowseItem, b: BrowseItem) => number> = {
    'price-asc': (a, b) => a.bike.price - b.bike.price,
    'price-desc': (a, b) => b.bike.price - a.bike.price,
    range: (a, b) => (b.bike.rangePractical || 0) - (a.bike.rangePractical || 0),
    weight: (a, b) => (a.bike.weight || 999) - (b.bike.weight || 999),
  };
  return items.sort(by[f.sort]);
}
