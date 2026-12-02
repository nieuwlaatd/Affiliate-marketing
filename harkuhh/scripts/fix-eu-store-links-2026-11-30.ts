/**
 * Eenmalige catalogusfix (2026-11-30): affiliatelinks die Amerikaanse bezoekers naar
 * een Europese webwinkel stuurden, of naar een product dat niet meer bestaat.
 *
 * Bewijs (zie research/catalog-fixes-2026-11-30.md):
 * - dyucycle.com, duotts.com en engwe.com: EUR-winkels die niet naar de VS verzenden (meta.json).
 * - samebike.com: EUR-winkel met EU-specs en retouradres in Polen; aparte VS-winkel bestaat.
 * - De VS-URL's hieronder zijn op 2026-11-30 gezien in de "all products"-lijst van de VS-winkel.
 *
 * Regel: VS-versie bestaat -> link naar de VS-winkel. Geen VS-versie -> available=false
 * (de fietspagina blijft bestaan met een "no longer available"-melding; is_active blijft true).
 *
 * Gebruik:  npx tsx scripts/fix-eu-store-links-2026-11-30.ts          (dry run)
 *           npx tsx scripts/fix-eu-store-links-2026-11-30.ts --apply  (schrijven)
 * Back-up van de rijen vooraf: research/backups/ebikes-before-fix-2026-11-30.json
 */
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

config({ path: '.env.local' });

type Key = { brand: string; model: string };
type Switch = Key & { url: string; extra?: Record<string, unknown> };

const SWITCH: Switch[] = [
  // DYU: de VS-M20 is een ander model dan de EU-pedelec (750 W, 28 mph, 88 lb).
  { brand: 'DYU', model: 'M20', url: 'https://us.dyucycle.com/products/dyu-m20-20-inch-long-range-electric-motorcycle', extra: { price: 849, price_usd: 849, bike_class: 'class-3', max_speed_mph: 28 } },
  { brand: 'DYU', model: 'D3F', url: 'https://us.dyucycle.com/products/dyu-small-electric-bike-d3f' },
  // SAMEBIKE: prijzen zoals op 2026-11-30 in de VS-winkel getoond (Cyber Monday).
  { brand: 'SAMEBIKE', model: 'CY20', url: 'https://us.samebike.com/products/cy20-portable-commuter-electric-bike', extra: { price: 559, price_usd: 559 } },
  { brand: 'SAMEBIKE', model: 'CY20 Pro', url: 'https://us.samebike.com/products/cy20-pro-portable-commuter-powerful-500w-electric-bike', extra: { price: 599, price_usd: 599 } },
  { brand: 'SAMEBIKE', model: 'LO26 Plus', url: 'https://us.samebike.com/products/lo26-plus-powerful-peak-1500w-fat-tire-foldable-electric-bike', extra: { price: 999, price_usd: 999 } },
  { brand: 'SAMEBIKE', model: 'RS-A02 Pro', url: 'https://us.samebike.com/products/rs-a02-pro-off-road-peak-1500w-fat-tire-foldable-electric-bike', extra: { price: 999, price_usd: 999 } },
  { brand: 'SAMEBIKE', model: 'RS-A02 Plus', url: 'https://us.samebike.com/products/rs-a02-plus-off-road-peak-1800w-fat-tire-foldable-electric-bike', extra: { price: 1199, price_usd: 1199 } },
  { brand: 'SAMEBIKE', model: 'M20', url: 'https://us.samebike.com/products/m20-off-road-peak-1800w-fat-tire-electric-bike', extra: { price: 999, price_usd: 999 } },
  { brand: 'SAMEBIKE', model: 'M20-III', url: 'https://us.samebike.com/products/m20-iii-off-road-peak-3000w-fat-tire-electric-bike', extra: { price: 1499, price_usd: 1499 } },
  { brand: 'SAMEBIKE', model: 'RS-A08-II', url: 'https://us.samebike.com/products/samebike-rsa08-off-road-electric-bike', extra: { price: 1399, price_usd: 1399 } },
  { brand: 'SAMEBIKE', model: 'STORM', url: 'https://us.samebike.com/products/storm-large-battery-fat-tire-powerful-1000w-peak-1800w-electric-bike', extra: { price: 1599, price_usd: 1599 } },
  { brand: 'SAMEBIKE', model: 'CREST', url: 'https://us.samebike.com/products/crest-large-battery-fat-tire-powerful-1000w-mountain-electric-bike', extra: { price: 1599, price_usd: 1599 } },
  // ENGWE: prijzen niet aangepast; de VS-prijzen zijn nog niet gemeten.
  { brand: 'ENGWE', model: 'Engine Pro 2.0', url: 'https://us.engwe.com/products/engwe-engine-pro-2-0' },
  { brand: 'ENGWE', model: 'E26', url: 'https://us.engwe.com/products/engwe-e26' },
  { brand: 'ENGWE', model: 'T14', url: 'https://us.engwe.com/products/engwe-t14-350w-miniebike' },
  { brand: 'ENGWE', model: 'L20', url: 'https://us.engwe.com/products/l20' },
  { brand: 'ENGWE', model: 'M20', url: 'https://us.engwe.com/products/m20' },
  { brand: 'ENGWE', model: 'EP-2 Pro', url: 'https://us.engwe.com/products/engwe-ep-2-pro-750w-folding-electric-mountain-bike' },
  { brand: 'ENGWE', model: 'X20/X24/X26', url: 'https://us.engwe.com/products/x26' },
  { brand: 'ENGWE', model: 'LE20', url: 'https://us.engwe.com/products/le20' },
];

const UNAVAILABLE: Key[] = [
  // DYU: alleen in de EU-winkel (C9, T1, C2, C6) of nergens meer (A5, A1F Pro, C5, Stroll 1).
  ...['A5', 'A1F Pro', 'C9', 'T1', 'C2', 'C5', 'C6', 'Stroll 1'].map((model) => ({ brand: 'DYU', model })),
  // SAMEBIKE: niet in de VS-winkel; RS-A07 en EBE2 geven ook in de EU een 404.
  ...['20LVXD30-II', 'C05 Pro', 'LOTDM200-II', 'LO26-II-YD', 'SY26-II', 'XD26-II', 'RS-A07', 'EBE2', 'YINYU14', 'RS-A01 Pro', 'RS-A01 MEN', 'RS-A01 Plus'].map((model) => ({ brand: 'SAMEBIKE', model })),
  // DUOTTS: alleen een EUR-winkel die niet naar de VS verzendt; garantie alleen EU en VK.
  ...['C29-K', 'E29', 'F26 Lite', 'S26 AWD', 'F20', 'C29', 'C29 Lite', 'F26', 'E26', 'C29Max', 'N26'].map((model) => ({ brand: 'DUOTTS', model })),
  // ENGWE: niet in de VS-winkel; engwe.com verzendt niet naar de VS.
  ...['N1 Air', 'P20', 'P275 Pro', 'P275 ST', 'P275 SE', 'EP-2 3.0 Boost', 'EP-2 Boost', 'M1', 'L20 Boost', 'Engine X', 'L20 3.0 Boost', 'N1 Pro', 'L20 3.0 Pro', 'Engine Pro 3.0 Boost'].map((model) => ({ brand: 'ENGWE', model })),
];

// Losse datacorrectie: payload van de C29 Lite staat op de productpagina als 150 kg (330 lb).
const PAYLOAD_FIX: (Key & { max_weight: number })[] = [{ brand: 'DUOTTS', model: 'C29 Lite', max_weight: 330 }];

async function main() {
  const apply = process.argv.includes('--apply');
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await db.from('ebikes').select('id, brand, model, affiliate_url, price_usd, available').in('brand', ['DYU', 'SAMEBIKE', 'DUOTTS', 'ENGWE']);
  if (error || !data) throw error ?? new Error('no data');
  const find = (k: Key) => data.filter((r) => r.brand === k.brand && r.model === k.model);

  const plan: { id: string; label: string; patch: Record<string, unknown> }[] = [];
  const missing: string[] = [];
  for (const s of SWITCH) {
    const rows = find(s);
    if (rows.length === 0) missing.push(`${s.brand} ${s.model}`);
    for (const r of rows) plan.push({ id: r.id, label: `SWITCH ${s.brand} ${s.model}${r.available === false ? ' (staat al op unavailable)' : ''}`, patch: { affiliate_url: s.url, ...s.extra } });
  }
  for (const u of UNAVAILABLE) {
    const rows = find(u);
    if (rows.length === 0) missing.push(`${u.brand} ${u.model}`);
    for (const r of rows) if (r.available !== false) plan.push({ id: r.id, label: `UNAVAILABLE ${u.brand} ${u.model}`, patch: { available: false } });
  }
  for (const p of PAYLOAD_FIX) for (const r of find(p)) plan.push({ id: r.id, label: `PAYLOAD ${p.brand} ${p.model} -> ${p.max_weight} lb`, patch: { max_weight: p.max_weight } });

  plan.forEach((p) => console.log(p.label, JSON.stringify(p.patch)));
  console.log(`\n${plan.length} wijzigingen; niet gevonden: ${missing.length ? missing.join(', ') : 'geen'}`);
  if (!apply) return console.log('Dry run. Voeg --apply toe om te schrijven.');

  let ok = 0;
  for (const p of plan) {
    const { error: e } = await db.from('ebikes').update(p.patch).eq('id', p.id);
    if (e) console.error('FOUT', p.label, e.message);
    else ok++;
  }
  console.log(`Geschreven: ${ok}/${plan.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
