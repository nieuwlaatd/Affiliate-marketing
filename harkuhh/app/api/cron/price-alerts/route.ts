import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/brevo';
import { adminDb, dropEmail, fetchPrices, isMissingTable, isRealDrop, SITE_URL, type PriceRow } from '@/lib/price-alerts';

/**
 * Daily price-drop check (vercel.json cron). Compares each alert's last known
 * price (or the price when saved) with the catalog price, and sends one email
 * per address listing the real drops. Requires CRON_SECRET; Vercel sends it
 * as "Authorization: Bearer <CRON_SECRET>".
 *
 * Note: this only finds drops when catalog prices in Supabase are updated.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const db = adminDb();
  if (!db) return NextResponse.json({ error: 'not_ready' }, { status: 503 });

  const { data, error } = await db.from('price_alerts').select('id, email, slug, price_at_save, last_notified_price, token');
  if (isMissingTable(error)) return NextResponse.json({ skipped: 'table_missing' });
  if (error || !data) return NextResponse.json({ error: 'server' }, { status: 500 });

  type AlertRow = { id: string; email: string; slug: string; price_at_save: number; last_notified_price: number | null; token: string };
  const alerts = data as AlertRow[];
  const prices = await fetchPrices(db, [...new Set(alerts.map((a) => a.slug))]);

  const byEmail = new Map<string, { token: string; drops: { bike: PriceRow; from: number; id: string }[] }>();
  for (const a of alerts) {
    const now = prices.get(a.slug);
    if (!now) continue;
    const baseline = Number(a.last_notified_price ?? a.price_at_save);
    if (!isRealDrop(baseline, now.price)) continue;
    const entry = byEmail.get(a.email) ?? { token: a.token, drops: [] };
    entry.drops.push({ bike: now, from: baseline, id: a.id });
    byEmail.set(a.email, entry);
  }

  let sent = 0;
  for (const [email, { token, drops }] of byEmail) {
    const mail = dropEmail(drops, `${SITE_URL}/api/price-alerts/unsubscribe?token=${token}`);
    try {
      const res = await sendEmail({ to: [{ email }], subject: mail.subject, htmlContent: mail.html });
      if (res === null) continue; // no Brevo key: do not mark as notified
      sent++;
      for (const d of drops) {
        await db
          .from('price_alerts')
          .update({ last_notified_price: d.bike.price, updated_at: new Date().toISOString() })
          .eq('id', d.id);
      }
    } catch {
      // try again tomorrow
    }
  }

  return NextResponse.json({ checked: alerts.length, emails_with_drops: byEmail.size, sent });
}
