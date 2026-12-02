import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/brevo';
import { adminDb, confirmationEmail, fetchPrices, isMissingTable, shortlistEmail, SITE_URL } from '@/lib/price-alerts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Turn on (or update) price-drop alerts for the visitor's saved bikes.
 * Body: { email, slugs[], source? }. Prices are taken from the catalog, never
 * from the browser. source "fitcheck" sends the shortlist email instead of the
 * plain confirmation. Returns 503 until supabase/price_alerts.sql has been run.
 */
export async function POST(req: Request) {
  let body: { email?: unknown; slugs?: unknown; source?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const slugs = Array.isArray(body.slugs) ? [...new Set(body.slugs.filter((s): s is string => typeof s === 'string' && s.length < 200))].slice(0, 50) : [];
  if (!EMAIL_RE.test(email) || email.length > 254) return NextResponse.json({ error: 'invalid_email' }, { status: 400 });
  if (slugs.length === 0) return NextResponse.json({ error: 'no_bikes' }, { status: 400 });

  const db = adminDb();
  if (!db) return NextResponse.json({ error: 'not_ready' }, { status: 503 });

  const prices = await fetchPrices(db, slugs);
  if (prices.size === 0) return NextResponse.json({ error: 'no_bikes' }, { status: 400 });

  // One unsubscribe token per email address.
  const existing = await db.from('price_alerts').select('token').eq('email', email).limit(1);
  if (isMissingTable(existing.error)) return NextResponse.json({ error: 'not_ready' }, { status: 503 });
  if (existing.error) return NextResponse.json({ error: 'server' }, { status: 500 });
  const token = (existing.data?.[0]?.token as string | undefined) ?? crypto.randomUUID();

  const rows = [...prices.values()].map((p) => ({
    email,
    slug: p.slug,
    price_at_save: p.price,
    token,
    updated_at: new Date().toISOString(),
  }));
  // Keep last_notified_price and the original save price for bikes already on alert.
  const { error } = await db.from('price_alerts').upsert(rows, { onConflict: 'email,slug', ignoreDuplicates: true });
  if (isMissingTable(error)) return NextResponse.json({ error: 'not_ready' }, { status: 503 });
  if (error) return NextResponse.json({ error: 'server' }, { status: 500 });

  const unsubscribeUrl = `${SITE_URL}/api/price-alerts/unsubscribe?token=${token}`;
  // Keep the shortlist in Fit Check order (best fit first), not database order.
  const bikes = slugs.map((s) => prices.get(s)).filter((p): p is NonNullable<typeof p> => !!p);
  const mail = body.source === 'fitcheck' ? shortlistEmail(bikes, unsubscribeUrl) : confirmationEmail(bikes, unsubscribeUrl);
  try {
    await sendEmail({ to: [{ email }], subject: mail.subject, htmlContent: mail.html });
  } catch {
    // The alert is saved; a failed confirmation mail should not fail the signup.
  }

  return NextResponse.json({ ok: true, bikes: prices.size });
}
