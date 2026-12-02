import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/brevo';
import { describeChange, runCatalogSync } from '@/lib/catalog-sync';
import { adminDb, escapeHtml } from '@/lib/price-alerts';

// Tot 45 winkels, per winkel een voor een met een pauze ertussen.
export const maxDuration = 300;

/**
 * Dagelijkse voorraad- en prijscheck (vercel.json cron, voor de prijsalerts van 15:00 UTC).
 * Regels en grenzen: lib/catalog-sync.ts. Vereist CRON_SECRET; Vercel stuurt die mee
 * als "Authorization: Bearer <CRON_SECRET>". Met ?dry=1 meet hij alleen.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const db = adminDb();
  if (!db) return NextResponse.json({ error: 'not_ready' }, { status: 503 });

  const dry = new URL(req.url).searchParams.get('dry') === '1';
  let report;
  try {
    report = await runCatalogSync(db, { apply: !dry });
  } catch (e) {
    console.error('catalog-sync failed:', e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }

  // Eén regel per run in de Vercel-logs, zodat de uitkomst ook zonder mail na te kijken is.
  console.log(
    `catalog-sync: ${dry ? 'dry run' : report.blocked ? `blocked (${report.blocked})` : 'live run'}, checked ${report.checked} of ${report.bikes} bikes, ` +
      `${report.changes.length} changes, ${report.flagged.length} flagged, ${report.skipped.length} stores skipped` +
      (report.skipped.length ? `: ${report.skipped.map((s) => `${s.host} (${s.bikes}, ${s.why})`).join('; ')}` : ''),
  );
  for (const c of [...report.changes, ...report.flagged]) console.log(`catalog-sync: ${describeChange(c)}`);

  // Seintje naar de beheerder als er iets veranderd of gemeld is (no-op zonder Brevo of ADMIN_EMAIL).
  const admin = process.env.ADMIN_EMAIL;
  if (admin && !dry && (report.changes.length || report.flagged.length || report.blocked)) {
    const list = (title: string, items: string[]) =>
      items.length ? `<p><strong>${title}</strong></p><ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : '';
    try {
      await sendEmail({
        to: [{ email: admin }],
        subject: `Catalog check: ${report.blocked ? 'nothing applied' : `${report.changes.length} changes`}`,
        htmlContent:
          (report.blocked ? `<p><strong>Nothing applied:</strong> ${escapeHtml(report.blocked)}</p>` : '') +
          list(report.applied ? 'Applied' : 'Found', report.changes.map(describeChange)) +
          list('Not applied, check by hand', report.flagged.map(describeChange)) +
          `<p>Checked ${report.checked} of ${report.bikes} bikes. Every change is in the table catalog_sync_log.</p>`,
      });
    } catch {
      // De wijzigingen staan in het logboek; een mislukte mail mag de run niet laten falen.
    }
  }

  return NextResponse.json({
    applied: report.applied,
    blocked: report.blocked ?? null,
    bikes: report.bikes,
    checked: report.checked,
    changes: report.changes.length,
    flagged: report.flagged.length,
    skipped_hosts: report.skipped.length,
  });
}
