import { createClient } from '@supabase/supabase-js';
import { EBike } from './types';
import catalogSnapshot from '@/data/catalog-snapshot.json';
import affiliateMap from '@/data/site_affiliate_map.json';

/**
 * Multi-affiliate URL tagging system.
 *
 * Each entry maps a brand keyword (matched against the destination hostname or
 * the bike's `brand` field) to a function that injects the correct affiliate
 * tracking parameters for that brand's network.
 *
 * IMPORTANT FOR DYLAN: replace every `YOUR_..._ID` placeholder with the real
 * affiliate / publisher ID you receive AFTER each program approves you.
 * Until then the original URL is returned untagged (no commission, but no
 * broken links either).
 */

const PLACEHOLDER = /^YOUR_.*_ID$/;

function appendParam(urlStr: string, key: string, value: string): string {
  if (!value || PLACEHOLDER.test(value)) return urlStr;
  try {
    const url = new URL(urlStr);
    url.searchParams.set(key, value);
    return url.toString();
  } catch {
    return urlStr;
  }
}

/** Append several query params at once (e.g. ref + utm_* for GoAffPro). */
function appendParams(urlStr: string, params: Record<string, string>): string {
  try {
    const url = new URL(urlStr);
    for (const [k, v] of Object.entries(params)) {
      if (v && !PLACEHOLDER.test(v)) url.searchParams.set(k, v);
    }
    return url.toString();
  } catch {
    return urlStr;
  }
}

// --- Affiliate IDs ---
// Direct codes from approved programs are real values.
// `YOUR_..._ID` placeholders are filled in after each network approves you.
const AFFILIATE_IDS = {
  engweRef: 'uzjsbqmm', // herkend door us.engwe.com en engwe-bikes.com (2026-12-02)
  walfiskeRef: 'n2s1jiavyb', // herkend door walfiskebike.com (2026-12-02), cookie 3 dagen
  eunorauRef: 'mtilusfn', // herkend door eunorau-ebike.com (2026-12-02), cookie 7 dagen
  duottsRef: 'bestbikeforme', // niet getest: geen leverbare fietsen
  samebikeRef: 'ylbjvzes', // NIET herkend door us.samebike.com (2026-12-02): pending
  dyuRef: 'n2s1jiavyb', // NIET herkend door us.dyucycle.com (2026-12-02): pending
  vtuviaRef: 'n2s1jiavyb', // herkend door vtuviaebike.com (2026-12-02), cookie 30 dagen
  // Awin publisher ID (awinaffid), from the Awin dashboard after approval.
  awinPublisherId: 'YOUR_AWIN_PUBLISHER_ID',
} as const;

/**
 * Network programs (Awin, Impact, Rakuten, AvantLink).
 *
 * These networks do not work with one ID appended to the merchant URL: each
 * program has its own tracking link. The old taggers here (irclickid, sscid,
 * ranMID, AvantLink tt=) set click IDs the network adds itself and would not
 * have attributed, see affiliate_tools/RESEARCH.md section 6.
 *
 * data/site_affiliate_map.json lists the programs you joined, with the exact
 * tracking link per destination URL. Generate it with
 * `py -m affiliate_tools export-site` and copy
 * affiliate_tools/output/site_affiliate_map.json to harkuhh/data/.
 * Awin links can also be built from the documented cread.php format, so a new
 * Awin bike is tagged even before the map is regenerated.
 */
type NetworkEntry = {
  brand: string;
  match: string[];
  network: string;
  advertiser_id: string;
  links: Record<string, string>;
};
const NETWORK_ENTRIES = (affiliateMap as unknown as { entries: NetworkEntry[] }).entries ?? [];

function awinLink(destUrl: string, advertiserId: string): string {
  if (!advertiserId || PLACEHOLDER.test(AFFILIATE_IDS.awinPublisherId)) return destUrl;
  const u = new URL('https://www.awin1.com/cread.php');
  u.searchParams.set('awinmid', advertiserId);
  u.searchParams.set('awinaffid', AFFILIATE_IDS.awinPublisherId);
  u.searchParams.set('ued', destUrl);
  return u.toString();
}

/** Tracking link for a joined network program, or null if the brand has none. */
function networkLink(urlStr: string, brand?: string): string | null {
  const haystack = `${urlStr} ${brand || ''}`.toLowerCase();
  for (const e of NETWORK_ENTRIES) {
    if (!e.match.some((m) => m && haystack.includes(m))) continue;
    const exact = e.links?.[urlStr];
    if (exact) return exact;
    if (e.network === 'awin') return awinLink(urlStr, e.advertiser_id);
    // Joined, but no API link for this URL yet: rerun export-site. Until then
    // the link stays clean instead of guessing a format.
    return urlStr;
  }
  return null;
}

type Tagger = (url: string) => string;

// `pending: true` => program not yet approved; links stay untagged (clean,
// no broken links, no attribution) until you flip the flag after approval.
const AFFILIATE_TAGS: { match: string[]; tag: Tagger; pending?: boolean }[] = [
  {
    match: ['engwe'],
    tag: (url) => appendParam(url, 'ref', AFFILIATE_IDS.engweRef),
  },
  {
    match: ['walfiske', 'walfiskebike'],
    tag: (url) => appendParam(url, 'ref', AFFILIATE_IDS.walfiskeRef),
  },
  {
    match: ['eunorau'],
    tag: (url) =>
      appendParams(url, {
        ref: AFFILIATE_IDS.eunorauRef,
        utm_medium: 'affiliate',
        utm_source: 'goaffpro',
      }),
  },
  {
    match: ['duotts'],
    tag: (url) => appendParam(url, 'ref', AFFILIATE_IDS.duottsRef),
  },
  // Getest op 2026-12-02 via de openbare GoAffPro-lookup (api2.goaffpro.com/shop):
  // ENGWE, VTUVIA, Walfisk en Eunorau herkennen onze code. SAMEBIKE en DYU niet,
  // dus die links blijven schoon en tellen niet als betaald tot er een code is
  // voor de VS-winkel (research/affiliate-funnel-audit.md, paragraaf 2.4).
  {
    // us.samebike.com draait geen GoAffPro; de code hoort bij de EU-winkel.
    match: ['samebike', 'same-bike', 'same bikes'],
    tag: (url) => appendParam(url, 'ref', AFFILIATE_IDS.samebikeRef),
    pending: true,
  },
  {
    // us.dyucycle.com: "Affiliate not found" voor deze code.
    match: ['dyu', 'dyucycle'],
    tag: (url) => appendParam(url, 'ref', AFFILIATE_IDS.dyuRef),
    pending: true,
  },
  {
    match: ['vtuvia', 'vtuviaebike'],
    tag: (url) => appendParam(url, 'ref', AFFILIATE_IDS.vtuviaRef),
  },
  // Network brands (Aventon, Trek, Rad, Velotric, Lectric, Velowave,
  // Specialized, Heybike) are not listed here: see NETWORK_ENTRIES above.
  // A GoAffPro or UpPromote brand gets its own ref code per shop, never a
  // shared one.
];

function withAffiliateTag(urlStr: string | null | undefined, brand?: string): string {
  if (!urlStr) return '';
  const network = networkLink(urlStr, brand);
  if (network) return network;
  const haystack = `${urlStr} ${brand || ''}`.toLowerCase();
  for (const entry of AFFILIATE_TAGS) {
    if (entry.match.some((m) => haystack.includes(m))) {
      // Pending programs: leave the link clean until approved.
      return entry.pending ? urlStr : entry.tag(urlStr);
    }
  }
  return urlStr;
}

/**
 * SubID per click, so a sale in a network dashboard can be traced back to the
 * channel and the button (GROEIPLAN-2026-12.md, Spoor 0). Each network has its
 * own parameter; it is chosen from the tracking link's host, never from the
 * `affiliate_network` column (that column says what we applied for, not what is
 * live). Direct ref codes (GoAffPro) get no subID: not verified that it works.
 * Max 50 characters (Awin's documented clickref length).
 */
const SUBID_PARAMS: { host: RegExp; param: string }[] = [
  { host: /(^|\.)awin1\.com$/, param: 'clickref' },
  // Impact tracking domains (vanity hosts on sjv.io, pxf.io and friends).
  { host: /(^|\.)(sjv\.io|pxf\.io|7eer\.net|ojrq\.net|evyy\.net|i\d+\.net|r3vg\.net|impactradius\.com)$/, param: 'subId1' },
  { host: /(^|\.)avantlink\.com$/, param: 'ctc' },
  { host: /(^|\.)linksynergy\.com$/, param: 'u1' },
];

export function withSubId(trackingUrl: string, subId: string): string {
  try {
    const url = new URL(trackingUrl);
    const hit = SUBID_PARAMS.find((p) => p.host.test(url.hostname));
    if (!hit) return trackingUrl;
    url.searchParams.set(hit.param, subId.slice(0, 50));
    return url.toString();
  } catch {
    return trackingUrl;
  }
}

/**
 * Rider height is stored in inches, but some scraped rows (ENGWE, 2026-11)
 * hold centimeters (152 to 198). No adult rider is over 96 inches tall, so a
 * value above 96 is centimeters: convert it instead of telling a 5'10" rider
 * the bike is "made for 12'8" to 15'9"".
 */
function riderHeightInches(v: unknown): number | undefined {
  const n = Number(v);
  if (!v || !Number.isFinite(n) || n <= 0) return undefined;
  return n > 96 ? Math.round(n / 2.54) : n;
}

export function mapRowToEBike(row: Record<string, unknown>): EBike {
  const brand = row.brand as string;
  const rawUrl = (row.affiliate_url as string) || '';
  const affiliateUrl = withAffiliateTag(rawUrl, brand);
  return {
    id: row.id as string,
    slug: row.slug as string,
    brand,
    model: row.model as string,
    year: row.year as number,
    price: Number(row.price_usd ?? row.price),
    updatedAt: row.updated_at as string | undefined,
    priceCategory: (row.price_category as EBike['priceCategory']) || 'mid-range',
    images: (row.images as string[]) || [],
    motorType: (row.motor_type as EBike['motorType']) || 'rear-hub',
    // "Hub" / "Mid-drive" are leftover motor-type placeholders, not real brand
    // names (SEO-LOG.md run 62, in git history) -- treat them as unset so the UI
    // doesn't show a redundant or blank "Motor brand" row.
    motorBrand: ['Hub', 'Mid-drive'].includes(row.motor_brand as string)
      ? undefined
      : (row.motor_brand as string) || undefined,
    torque: row.torque as number,
    supportLevels: row.support_levels as number,
    batteryCapacity: row.battery_capacity as number,
    rangeManufacturer: Number(row.range_manufacturer ?? row.range_miles ?? 0),
    rangePractical: Number(row.range_practical ?? row.range_miles ?? 0),
    chargeTime: Number(row.charge_time),
    batteryRemovable: row.battery_removable as boolean,
    frameType: (row.frame_type as EBike['frameType']) || 'step-over',
    frameMaterial: row.frame_material as string,
    wheelSize: Number(row.wheel_size),
    weight: Number(row.weight_lbs ?? row.weight),
    maxWeight: row.max_weight as number,
    gearType: (row.gear_type as EBike['gearType']) || 'derailleur',
    gearCount: row.gear_count as number,
    gearBrand: row.gear_brand as string,
    suitableFor: (row.suitable_for as EBike['suitableFor']) || [],
    scoreOverall: Number(row.score_overall ?? 0),
    scoreValue: Number(row.score_value ?? row.score_price_quality ?? 0),
    scoreRange: Number(row.score_range ?? 0),
    scorePower: Number(row.score_power ?? 0),
    scoreComfort: Number(row.score_comfort ?? 0),
    scoreBuildQuality: Number(row.score_build_quality ?? 0),
    scoreVersatility: Number(row.score_versatility ?? 0),
    affiliateUrl,
    // True only when a live code or tracking link was added: the honest answer
    // to "can this click earn money", unlike affiliateNetwork.
    affiliateTagged: !!rawUrl && affiliateUrl !== rawUrl,
    storeUrl: rawUrl || undefined,
    testRideUrl: withAffiliateTag(row.test_ride_url as string, brand),
    bikeClass: row.bike_class as EBike['bikeClass'],
    hasThrottle: row.has_throttle as boolean,
    hasSuspension: row.has_suspension as EBike['hasSuspension'],
    maxSpeedMph: row.max_speed_mph as number,
    affiliateNetwork: row.affiliate_network as EBike['affiliateNetwork'],
    affiliateProgramId: row.affiliate_program_id as string,
    commissionPct: row.commission_pct as number,
    cookieDays: row.cookie_days as number,
    brandCountry: row.brand_country as string,
    shipsToUs: (row.ships_to_us as boolean) ?? true,
    available: (row.available as boolean) ?? true,
    warrantyYears: row.warranty_years as number,
    batteryCert: (row.battery_cert as EBike['batteryCert']) || undefined,
    batteryCertSource: (row.battery_cert_source as string) || undefined,
    payloadSource: (row.payload_source as string) || undefined,
    checksVerifiedAt: (row.checks_verified_at as string) || undefined,
    description: row.description as string,
    highlights: (row.highlights as string[]) || [],
    availableFrameSizes: (row.available_frame_sizes as number[]) || [],
    minRiderHeight: riderHeightInches(row.min_rider_height),
    maxRiderHeight: riderHeightInches(row.max_rider_height),
    dimensions: row.dimensions as EBike['dimensions'],
    fullSpecs: row.full_specs as Record<string, string>,
  };
}

function supabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

/**
 * Without Supabase env (Vercel Preview deployments, a fresh clone) or when a
 * query fails, read data/catalog-snapshot.json: the full `ebikes` table as
 * raw rows (refresh with `npm run catalog:snapshot`). It holds every bike
 * that ever had a page, so the 301s from the old /e-bikes/[brand]/[model]
 * URLs never end on a 404. Production has the env vars and reads Supabase.
 */
function hasSupabaseEnv(): boolean {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

let warned = false;
function snapshotBikes(reason: string): EBike[] {
  if (!warned) {
    console.warn(`[ebike-data] ${reason}: using data/catalog-snapshot.json`);
    warned = true;
  }
  return (catalogSnapshot as Record<string, unknown>[]).map(mapRowToEBike);
}

export async function getAllBikes(): Promise<EBike[]> {
  if (!hasSupabaseEnv()) return snapshotBikes('Supabase env missing');
  const { data, error } = await supabase()
    .from('ebikes')
    .select('*')
    .order('score_overall', { ascending: false });

  if (error || !data?.length) {
    if (error) console.error('Error fetching ebikes:', error);
    return snapshotBikes('Supabase query failed');
  }
  return data.map(mapRowToEBike);
}

export async function getBikeBySlug(slug: string): Promise<EBike | undefined> {
  if (!hasSupabaseEnv()) return snapshotBikes('Supabase env missing').find((b) => b.slug === slug);
  const { data, error } = await supabase()
    .from('ebikes')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (data) return mapRowToEBike(data);
  // A failed query, or a row that was removed from the table: the snapshot
  // still knows the bike, so its old URL keeps working.
  if (error) console.error('Error fetching ebike:', error);
  return (catalogSnapshot as Record<string, unknown>[]).filter((r) => r.slug === slug).map(mapRowToEBike)[0];
}

export async function getSimilarBikes(bike: EBike, count: number = 3): Promise<EBike[]> {
  const allBikes = await getAllBikes();
  return allBikes
    .filter((b) => b.id !== bike.id && b.available !== false)
    .map((b) => {
      let similarity = 0;
      if (b.brand === bike.brand) similarity += 2;
      const sharedUsage = b.suitableFor.filter((u) => bike.suitableFor.includes(u));
      similarity += sharedUsage.length;
      if (b.frameType === bike.frameType) similarity += 1;
      if (b.motorType === bike.motorType) similarity += 1;
      if (Math.abs(b.price - bike.price) < 400) similarity += 2;
      return { bike: b, similarity };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, count)
    .map((s) => s.bike);
}

