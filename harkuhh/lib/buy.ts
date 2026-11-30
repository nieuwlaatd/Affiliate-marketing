/**
 * Waar een Amerikaanse koper een fiets kan kopen: types en pure functies.
 * Zonder data-import, zodat client-componenten dit kunnen gebruiken zonder de
 * onderzoeksfile mee te bundelen. De data per merk komt uit lib/availability.ts
 * (server) en gaat als slanke map naar de client.
 */

export type BuyChannel = 'home' | 'shop' | 'pickup' | 'store';

export const BUY_CHANNELS: { id: BuyChannel; label: string }[] = [
  { id: 'home', label: 'Ships to your home' },
  { id: 'shop', label: 'Local bike shop' },
  { id: 'pickup', label: 'Order online, pick up' },
  { id: 'store', label: 'Big-box store' },
];

export const RETAILER_NAMES: Record<string, string> = {
  amazon: 'Amazon',
  walmart: 'Walmart',
  costco: 'Costco',
  target: 'Target',
  bestbuy: 'Best Buy',
  rei: 'REI',
  dicks: "Dick's",
};

export interface BuyInfo {
  /** Brand ships to a US home address. null = not verified. */
  home: boolean | null;
  shipsAK: boolean | null;
  shipsHI: boolean | null;
  /** Sold through local bike shops. */
  shop: boolean | null;
  testRides: boolean | null;
  pickup: boolean;
  retailers: string[];
  dealerLocatorUrl: string | null;
  hardToGet: boolean;
}

/** Levert het merk naar huis in deze staat? null = onbekend. */
export function shipsToState(info: BuyInfo, state?: string): boolean | null {
  if (info.home !== true) return info.home;
  if (state === 'AK') return info.shipsAK;
  if (state === 'HI') return info.shipsHI;
  return true;
}

export function matchesChannel(info: BuyInfo | undefined, channel: BuyChannel, state?: string): boolean {
  if (!info) return false;
  switch (channel) {
    case 'home':
      return shipsToState(info, state) === true;
    case 'shop':
      return info.shop === true;
    case 'pickup':
      return info.pickup;
    case 'store':
      return info.retailers.length > 0;
  }
}

/**
 * Kan een bezoeker in deze staat de fiets ergens krijgen? Alleen voor Alaska en
 * Hawaii is dat een vraag: daar levert een groot deel van de webshops niet.
 * Een merk met winkels of grote retailers houden we zichtbaar.
 */
export function reachableIn(info: BuyInfo | undefined, state?: string): boolean {
  if (!info || (state !== 'AK' && state !== 'HI')) return true;
  if (shipsToState(info, state) !== false) return true;
  return info.shop === true || info.retailers.length > 0;
}

/** Korte regel voor een fietskaart, bijvoorbeeld "Online · Bike shops · Amazon". */
export function buySummary(info: BuyInfo | undefined): string | null {
  if (!info) return null;
  const parts: string[] = [];
  if (info.home) parts.push('Online');
  if (info.shop) parts.push('Bike shops');
  const names = info.retailers.map((r) => RETAILER_NAMES[r] ?? r);
  if (names.length) parts.push(names.length > 2 ? `${names.slice(0, 2).join(', ')} +${names.length - 2}` : names.join(', '));
  return parts.length ? parts.join(' · ') : null;
}
