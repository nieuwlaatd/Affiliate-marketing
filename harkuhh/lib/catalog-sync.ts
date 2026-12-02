// Server-only: schrijft met de service role in `ebikes`. Nooit importeren in een client component.
import type { adminDb } from '@/lib/price-alerts';

/**
 * Dagelijkse voorraad- en prijscheck (app/api/cron/catalog-sync, scripts/catalog-sync.ts).
 *
 * Vraagt per fiets de openbare productdata van de winkel op (Shopify: <product>.js)
 * en past twee dingen aan in `ebikes`:
 *   - available: false als alle uitvoeringen uitverkocht zijn of de pagina weg is (404),
 *     en weer true zodra er voorraad is, maar alleen voor fietsen die deze check zelf
 *     uit heeft gezet (zie catalog_sync_log). Wat met de hand op niet-leverbaar is
 *     gezet (EU-winkels, DUOTTS) blijft zo.
 *   - price en price_usd: de laagste prijs van een uitvoering die op voorraad is.
 *
 * Voorzichtig met opzet: een fout, een rate limit of een winkel die geen Shopify is
 * of geen dollars toont, betekent overslaan, nooit wijzigen. Elke wijziging komt in
 * catalog_sync_log (supabase/catalog_sync_log.sql); zonder die tabel wijzigt er niets.
 * Geen nieuwe fietsen, geen pagina's: alleen voorraad en prijs van wat er al staat.
 */

type Db = NonNullable<ReturnType<typeof adminDb>>;

const UA = 'Mozilla/5.0 (compatible; catalog-check/1.0)';
const DELAY_MS = 1200; // tussen twee verzoeken aan dezelfde winkel
const TIMEOUT_MS = 12_000;
const MAX_HOST_ERRORS = 2; // daarna de rest van die winkel overslaan
/** Meer dan dit aantal voorraadwijzigingen in een run wijst op een storing: dan niets toepassen. */
const MAX_AVAILABILITY_CHANGES = 40;
/** Een nieuwe prijs buiten deze band (t.o.v. de oude) wordt gemeld, niet toegepast. */
const PRICE_BAND: [number, number] = [0.5, 1.5];

export interface SyncChange {
  slug: string;
  brand: string;
  model: string;
  field: 'available' | 'price';
  from: string;
  to: string;
  reason: string;
}

export interface SyncReport {
  applied: boolean;
  /** Waarom er niets is toegepast terwijl dat wel gevraagd was. */
  blocked?: string;
  bikes: number;
  checked: number;
  skipped: { host: string; bikes: number; why: string }[];
  changes: SyncChange[];
  /** Gezien maar bewust niet toegepast (prijs buiten de band). */
  flagged: SyncChange[];
}

interface Row {
  id: string;
  slug: string;
  brand: string;
  model: string;
  price: number;
  available: boolean;
  url: URL;
}

type Product = { state: 'ok'; inStock: boolean; price: number | null } | { state: 'gone' } | { state: 'error' };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Altijd met ?country=US: winkels met Shopify Markets tonen anders de prijs, valuta
 * en het aanbod van het land waar het verzoek vandaan komt (vanuit Nederland gaf
 * Priority euro's; met country=US de Amerikaanse prijs).
 */
async function get(url: string): Promise<Response | null> {
  try {
    return await fetch(`${url}?country=US`, { headers: { 'User-Agent': UA, Accept: 'application/json,text/html' }, cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    return null;
  }
}

/** De valuta waarin deze winkel ons prijzen toont, of null als het geen Shopify-winkel is. */
async function storeCurrency(origin: string): Promise<string | null> {
  const res = await get(`${origin}/cart.js`);
  if (!res?.ok) return null;
  try {
    const cart = (await res.json()) as { currency?: unknown };
    return typeof cart.currency === 'string' ? cart.currency : null;
  } catch {
    return null;
  }
}

async function checkProduct(url: URL): Promise<Product> {
  const page = `${url.origin}${url.pathname.replace(/\/$/, '')}`;
  const res = await get(`${page}.js`);
  if (!res) return { state: 'error' };
  if (res.status === 404) {
    // Alleen "weg" als de gewone pagina ook een 404 geeft.
    await sleep(DELAY_MS);
    const html = await get(page);
    return html?.status === 404 ? { state: 'gone' } : { state: 'error' };
  }
  if (!res.ok) return { state: 'error' };
  try {
    const p = (await res.json()) as { variants?: { price?: unknown; available?: unknown }[] };
    if (!Array.isArray(p.variants) || p.variants.length === 0) return { state: 'error' };
    const inStock = p.variants.filter((v) => v.available === true);
    const prices = inStock.map((v) => Number(v.price) / 100).filter((n) => n > 0);
    return { state: 'ok', inStock: inStock.length > 0, price: prices.length ? Math.min(...prices) : null };
  } catch {
    return { state: 'error' }; // geen JSON: rate limit of botblokkade
  }
}

function decide(row: Row, p: Product): { change?: SyncChange; flagged?: SyncChange; also?: SyncChange } {
  const base = { slug: row.slug, brand: row.brand, model: row.model };
  if (p.state === 'error') return {};
  if (row.available) {
    if (p.state === 'gone') return { change: { ...base, field: 'available', from: 'true', to: 'false', reason: 'product page gone (404)' } };
    if (!p.inStock) return { change: { ...base, field: 'available', from: 'true', to: 'false', reason: 'all variants sold out' } };
  } else if (p.state === 'gone' || !p.inStock) {
    return {};
  }
  // Op voorraad: prijs vergelijken, en eventueel weer leverbaar maken.
  const back: SyncChange | undefined = row.available ? undefined : { ...base, field: 'available', from: 'false', to: 'true', reason: 'back in stock' };
  if (p.price === null || Math.abs(p.price - row.price) < 1) return { change: back };
  const price: SyncChange = { ...base, field: 'price', from: String(row.price), to: String(p.price), reason: 'lowest in-stock price in the store' };
  const ratio = row.price > 0 ? p.price / row.price : 0;
  if (ratio < PRICE_BAND[0] || ratio > PRICE_BAND[1]) return { change: back, flagged: { ...price, reason: 'price change too large, check by hand' } };
  return back ? { change: back, also: price } : { change: price };
}

/**
 * `apply: false` meet alleen en geeft terug wat er zou veranderen.
 * `brands` beperkt de check tot die merken (voor een proef).
 */
export async function runCatalogSync(db: Db, opts: { apply: boolean; brands?: string[] }): Promise<SyncReport> {
  const report: SyncReport = { applied: false, bikes: 0, checked: 0, skipped: [], changes: [], flagged: [] };

  const cat = await db.from('ebikes').select('id, slug, brand, model, price, price_usd, available, is_active, affiliate_url');
  if (cat.error || !cat.data) throw new Error(`catalog: ${cat.error?.message}`);

  // Welke fietsen heeft deze check zelf uitgezet? Alleen die mogen weer aan.
  const log = await db.from('catalog_sync_log').select('slug, new_value, created_at').eq('field', 'available').order('created_at', { ascending: true });
  const logReady = !log.error;
  const offBySync = new Set<string>();
  for (const l of (log.data ?? []) as { slug: string; new_value: string }[]) {
    if (l.new_value === 'false') offBySync.add(l.slug);
    else offBySync.delete(l.slug);
  }

  const byHost = new Map<string, Row[]>();
  for (const r of cat.data as Record<string, unknown>[]) {
    if (r.is_active === false) continue;
    if (opts.brands && !opts.brands.includes(String(r.brand))) continue;
    const available = r.available !== false;
    if (!available && !offBySync.has(String(r.slug))) continue; // met de hand uitgezet: niet aankomen
    let url: URL;
    try {
      url = new URL(String(r.affiliate_url));
    } catch {
      continue;
    }
    const row: Row = { id: String(r.id), slug: String(r.slug), brand: String(r.brand), model: String(r.model), price: Number(r.price_usd ?? r.price) || 0, available, url };
    report.bikes += 1;
    byHost.set(url.host, [...(byHost.get(url.host) ?? []), row]);
  }

  const todo: { row: Row; change: SyncChange }[] = [];
  await Promise.all(
    [...byHost].map(async ([host, rows]) => {
      const skip = (why: string, bikes: number) => report.skipped.push({ host, bikes, why });
      if (!rows.every((r) => r.url.pathname.includes('/products/'))) return skip('not a Shopify store', rows.length);
      const currency = await storeCurrency(rows[0].url.origin);
      if (!currency) return skip('store did not answer as a Shopify store', rows.length);
      if (currency !== 'USD') return skip(`store shows prices in ${currency} from this location`, rows.length);

      let errors = 0;
      for (let i = 0; i < rows.length; i++) {
        await sleep(DELAY_MS);
        const p = await checkProduct(rows[i].url);
        if (p.state === 'error') {
          errors += 1;
          if (errors >= MAX_HOST_ERRORS) return skip('store blocked or rate limited the check', rows.length - i + errors - 1);
          continue;
        }
        report.checked += 1;
        const d = decide(rows[i], p);
        for (const c of [d.change, d.also]) if (c) todo.push({ row: rows[i], change: c });
        if (d.flagged) report.flagged.push(d.flagged);
      }
    }),
  );

  todo.sort((a, b) => a.change.slug.localeCompare(b.change.slug));
  report.changes = todo.map((t) => t.change);
  if (!opts.apply || todo.length === 0) return report;

  if (!logReady) return { ...report, blocked: 'catalog_sync_log does not exist: run supabase/catalog_sync_log.sql first' };
  const availabilityChanges = report.changes.filter((c) => c.field === 'available').length;
  if (availabilityChanges > MAX_AVAILABILITY_CHANGES) {
    return { ...report, blocked: `${availabilityChanges} availability changes in one run looks like a fault, nothing applied` };
  }

  for (const { row, change } of todo) {
    const patch = change.field === 'available' ? { available: change.to === 'true' } : { price: Number(change.to), price_usd: Number(change.to) };
    const upd = await db.from('ebikes').update(patch).eq('id', row.id);
    if (upd.error) throw new Error(`update ${row.slug}: ${upd.error.message}`);
    const ins = await db.from('catalog_sync_log').insert({ slug: change.slug, field: change.field, old_value: change.from, new_value: change.to, reason: change.reason });
    if (ins.error) throw new Error(`log ${row.slug}: ${ins.error.message}`);
  }
  report.applied = true;
  return report;
}

/** Korte tekst voor de log en de mail aan de beheerder. */
export function describeChange(c: SyncChange): string {
  const what = c.field === 'price' ? `price $${c.from} to $${c.to}` : c.to === 'true' ? 'available again' : 'set to unavailable';
  return `${c.brand} ${c.model}: ${what} (${c.reason})`;
}
