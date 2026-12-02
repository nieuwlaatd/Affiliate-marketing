/**
 * Voorraad- en prijscheck met de hand draaien (dezelfde code als de dagelijkse cron).
 *
 *   npm run catalog:sync                    -> alleen meten: laat zien wat er zou veranderen
 *   npm run catalog:sync -- --brand ENGWE   -> alleen dit merk (mag meerdere keren)
 *   npm run catalog:sync -- --apply         -> ook toepassen in Supabase, met logregels
 *
 * Na --apply: `npm run catalog:snapshot` en de snapshot committen.
 * Leest harkuhh/.env.local (Supabase service role).
 */

import { join } from 'node:path';
import { config } from 'dotenv';
import { describeChange, runCatalogSync } from '@/lib/catalog-sync';
import { adminDb } from '@/lib/price-alerts';

config({ path: join(process.cwd(), '.env.local'), quiet: true });

async function main() {
  const args = process.argv.slice(2);
  const brands = args.flatMap((a, i) => (a === '--brand' && args[i + 1] ? [args[i + 1]] : []));
  const db = adminDb();
  if (!db) throw new Error('NEXT_PUBLIC_SUPABASE_URL of SUPABASE_SERVICE_ROLE_KEY ontbreekt in .env.local');

  const r = await runCatalogSync(db, { apply: args.includes('--apply'), brands: brands.length ? brands : undefined });
  console.log(`Fietsen in de check: ${r.bikes}, gemeten: ${r.checked}`);
  for (const s of r.skipped.sort((a, b) => b.bikes - a.bikes)) console.log(`  overgeslagen: ${s.host} (${s.bikes}): ${s.why}`);
  console.log(`\nWijzigingen: ${r.changes.length}`);
  for (const c of r.changes) console.log(`  ${describeChange(c)}`);
  if (r.flagged.length) {
    console.log(`\nAlleen gemeld, niet toegepast: ${r.flagged.length}`);
    for (const c of r.flagged) console.log(`  ${describeChange(c)}`);
  }
  console.log(r.blocked ? `\nNIET toegepast: ${r.blocked}` : r.applied ? '\nToegepast in Supabase.' : '\nNiets gewijzigd (proefrun of geen wijzigingen).');
}

main().catch((e) => {
  console.error((e as Error).message);
  process.exit(1);
});
