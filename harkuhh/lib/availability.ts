/**
 * Koopinformatie per merk, server-side. Bron: data/brand-availability.json
 * (gecontroleerd 2026-11-30, zie de README ernaast). Hier wordt die file
 * teruggebracht tot BuyInfo (lib/buy.ts); alleen die slanke vorm gaat naar
 * de client.
 */
import availability from '@/data/brand-availability.json';
import type { BuyInfo } from './buy';

type Row = {
  brand: string;
  directOnline: boolean | null;
  shipsTo: 'contiguous-us' | 'all-us' | 'limited' | 'none' | null;
  dealers: boolean | null;
  testRides: boolean | null;
  buyOnlinePickup?: boolean;
  retailers: string[];
  dealerLocatorUrl: string | null;
  hardToGet?: boolean;
};

/** Merken met shipsTo "limited", uit de README (Alaska and Hawaii): [Alaska, Hawaii]. */
const AK_HI_LIMITED: Record<string, [boolean | null, boolean | null]> = {
  DUOTTS: [false, true],
  Super73: [false, true], // Hawaii: niet de K1D
  Ride1Up: [false, false], // alleen de Portola gaat naar AK/HI
};

/** Catalogusmerken die onder een ander merk in de data staan. */
const ALIAS: Record<string, string> = { Electra: 'Trek' };

function toInfo(r: Row): BuyInfo {
  const home = r.directOnline === false || r.shipsTo === 'none' ? false : r.directOnline === true ? true : null;
  let ak: boolean | null = null;
  let hi: boolean | null = null;
  if (r.shipsTo === 'all-us') ak = hi = true;
  else if (r.shipsTo === 'contiguous-us' || r.shipsTo === 'none') ak = hi = false;
  else if (AK_HI_LIMITED[r.brand]) [ak, hi] = AK_HI_LIMITED[r.brand];
  return {
    home,
    shipsAK: ak,
    shipsHI: hi,
    shop: r.dealers,
    testRides: r.testRides,
    pickup: !!r.buyOnlinePickup,
    retailers: r.retailers ?? [],
    dealerLocatorUrl: r.dealerLocatorUrl,
    hardToGet: !!r.hardToGet,
  };
}

const BY_BRAND: Record<string, BuyInfo> = Object.fromEntries(
  (availability as Row[]).map((r) => [r.brand.toLowerCase(), toInfo(r)]),
);

export function buyInfoFor(brand: string): BuyInfo | undefined {
  return BY_BRAND[(ALIAS[brand] ?? brand).toLowerCase()];
}

/** Slanke map voor de client: alleen de merken die in de lijst voorkomen. */
export function buyInfoMap(brands: string[]): Record<string, BuyInfo> {
  const out: Record<string, BuyInfo> = {};
  for (const b of brands) {
    const info = buyInfoFor(b);
    if (info) out[b] = info;
  }
  return out;
}
