/**
 * Owner Notes: de maandelijkse mail (GROEIPLAN-2026-12.md, stap 2.2).
 *
 *   npm run owner-notes                      -> voorbeeld in out/owner-notes-preview.html, verstuurt niets
 *   npm run owner-notes -- --test jij@x.com  -> stuurt het voorbeeld naar een adres
 *   npm run owner-notes -- --send            -> stuurt naar iedereen met het vinkje en legt de prijzen vast
 *
 * Tekst per editie: data/owner-notes-issue.json (maand, intro, tip).
 * Ontvangers: alleen owner_reports met notify_results = true (het aparte vinkje).
 * Prijsdalingen: huidige catalogusprijs tegen data/owner-notes-baseline.json; die
 * wordt na --send bijgewerkt. Bestaat hij nog niet, dan telt data/catalog-snapshot.json.
 * Leest harkuhh/.env.local (Supabase service role, BREVO_API_KEY voor versturen).
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { config } from 'dotenv';
import { sendEmail } from '@/lib/brevo';
import { ownerNotesEmail, type NoteIssue, type NoteReport } from '@/lib/owner-notes';
import { OWNER_REPORT_REWARD, type AssistId, type TerrainId } from '@/lib/owner-reports';
import { adminDb, isMissingTable, isRealDrop, SITE_URL, type PriceRow } from '@/lib/price-alerts';

config({ path: join(process.cwd(), '.env.local'), quiet: true });

const BASELINE = join(process.cwd(), 'data', 'owner-notes-baseline.json');
const SNAPSHOT = join(process.cwd(), 'data', 'catalog-snapshot.json');
const ISSUE = join(process.cwd(), 'data', 'owner-notes-issue.json');
const MAX_REPORTS = 3;
const MAX_DROPS = 5;
const REPORT_WINDOW_DAYS = 45;

const brandSlug = (brand: string) => brand.toLowerCase().replace(/\s+/g, '-');
const priceOf = (r: Record<string, unknown>) => Number(r.price_usd ?? r.price) || 0;

function baselinePrices(): Map<string, number> {
  if (existsSync(BASELINE)) {
    const saved = JSON.parse(readFileSync(BASELINE, 'utf8')) as { prices: Record<string, number> };
    return new Map(Object.entries(saved.prices));
  }
  const rows = JSON.parse(readFileSync(SNAPSHOT, 'utf8')) as Record<string, unknown>[];
  return new Map(rows.map((r) => [String(r.slug), priceOf(r)]));
}

async function main() {
  const args = process.argv.slice(2);
  const send = args.includes('--send');
  const testTo = args.includes('--test') ? args[args.indexOf('--test') + 1] : undefined;
  if (args.includes('--test') && !testTo?.includes('@')) throw new Error('Geef een adres mee: --test jij@voorbeeld.com');

  const issue = JSON.parse(readFileSync(ISSUE, 'utf8')) as NoteIssue;
  const db = adminDb();
  if (!db) throw new Error('NEXT_PUBLIC_SUPABASE_URL of SUPABASE_SERVICE_ROLE_KEY ontbreekt in .env.local');

  // Catalogus: huidige prijzen en het bereik dat het merk opgeeft.
  const cat = await db.from('ebikes').select('slug, brand, model, price_usd, price, available, range_manufacturer, range_miles');
  if (cat.error || !cat.data) throw new Error(`Catalogus ophalen mislukt: ${cat.error?.message}`);
  const bikes = new Map((cat.data as Record<string, unknown>[]).map((r) => [String(r.slug), r]));

  const before = baselinePrices();
  const drops: { bike: PriceRow; from: number }[] = [];
  for (const [slug, r] of bikes) {
    const now = priceOf(r);
    const from = before.get(slug);
    if (r.available === false || !now || !from || !isRealDrop(from, now)) continue;
    const brand = String(r.brand);
    drops.push({ bike: { slug, brand, model: String(r.model), price: now, brandSlug: brandSlug(brand) }, from });
  }
  drops.sort((a, b) => b.from - b.bike.price - (a.from - a.bike.price));

  // Goedgekeurde reports van de laatste weken; het grootste verschil met de merkopgave eerst.
  const since = new Date(Date.now() - REPORT_WINDOW_DAYS * 86_400_000).toISOString();
  const rep = await db.from('owner_reports').select('*').eq('status', 'approved').gte('created_at', since);
  if (rep.error && !isMissingTable(rep.error)) throw new Error(`Owner reports ophalen mislukt: ${rep.error.message}`);
  const reports: (NoteReport & { gap: number })[] = ((rep.data ?? []) as Record<string, unknown>[]).map((r) => {
    const bike = r.bike_slug ? bikes.get(String(r.bike_slug)) : undefined;
    const claimed = bike ? Number(bike.range_manufacturer ?? bike.range_miles) || undefined : undefined;
    const rangeMi = Number(r.range_mi);
    return {
      publicName: String(r.public_name),
      state: String(r.state),
      bikeLabel: bike ? `${bike.brand} ${bike.model}` : String(r.bike_text),
      bikePath: bike ? `/bikes/${brandSlug(String(bike.brand))}/${encodeURIComponent(String(bike.slug))}` : undefined,
      rangeMi,
      claimedMi: claimed,
      riderWeightLb: Number(r.rider_weight_lb),
      terrain: r.terrain as TerrainId,
      assist: r.assist as AssistId,
      advice: String(r.advice),
      gap: claimed ? Math.abs(claimed - rangeMi) / claimed : 0,
    };
  });
  reports.sort((a, b) => b.gap - a.gap);

  // Ontvangers: alleen het aparte vinkje, en nooit een afgewezen report.
  const rec = await db.from('owner_reports').select('email, notify_token').eq('notify_results', true).neq('status', 'rejected');
  if (rec.error && !isMissingTable(rec.error)) throw new Error(`Ontvangers ophalen mislukt: ${rec.error.message}`);
  const recipients = new Map(((rec.data ?? []) as { email: string; notify_token: string }[]).map((r) => [r.email, r.notify_token]));

  const build = (token: string) =>
    ownerNotesEmail(issue, reports.slice(0, MAX_REPORTS), drops.slice(0, MAX_DROPS), `${SITE_URL}/api/price-alerts/unsubscribe?token=${token}`, OWNER_REPORT_REWARD);

  const preview = build('00000000-0000-0000-0000-000000000000');
  mkdirSync(join(process.cwd(), 'out'), { recursive: true });
  writeFileSync(join(process.cwd(), 'out', 'owner-notes-preview.html'), preview.html, 'utf8');
  console.log(`Onderwerp: ${preview.subject}`);
  console.log(`Reports: ${Math.min(reports.length, MAX_REPORTS)} van ${reports.length} goedgekeurd in ${REPORT_WINDOW_DAYS} dagen`);
  console.log(`Prijsdalingen: ${Math.min(drops.length, MAX_DROPS)} van ${drops.length}`);
  console.log(`Ontvangers met vinkje: ${recipients.size}`);
  console.log('Voorbeeld: out/owner-notes-preview.html');

  if (!send && !testTo) return;
  if (!process.env.BREVO_API_KEY) throw new Error('BREVO_API_KEY ontbreekt in .env.local: er is niets verstuurd.');

  if (testTo) {
    await sendEmail({ to: [{ email: testTo }], subject: `[TEST] ${preview.subject}`, htmlContent: preview.html });
    console.log(`Testmail verstuurd naar ${testTo}`);
    return;
  }

  let ok = 0;
  for (const [email, token] of recipients) {
    const mail = build(token);
    try {
      await sendEmail({ to: [{ email }], subject: mail.subject, htmlContent: mail.html });
      ok += 1;
    } catch (e) {
      console.error(`Mislukt voor een ontvanger: ${(e as Error).message}`);
    }
  }
  console.log(`Verstuurd: ${ok} van ${recipients.size}`);

  // De prijzen van nu zijn de basis voor de volgende editie.
  const prices = Object.fromEntries([...bikes].map(([slug, r]) => [slug, priceOf(r)]));
  writeFileSync(BASELINE, JSON.stringify({ date: new Date().toISOString().slice(0, 10), prices }, null, 2) + '\n', 'utf8');
  console.log('Prijsbasis bijgewerkt: data/owner-notes-baseline.json (commit dit bestand)');
}

main().catch((e) => {
  console.error((e as Error).message);
  process.exit(1);
});
