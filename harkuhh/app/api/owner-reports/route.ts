import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/brevo';
import { adminDb, escapeHtml, isMissingTable } from '@/lib/price-alerts';
import { ASSIST, BUY_AGAIN, LIMITS, TERRAIN } from '@/lib/owner-reports';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STATE_RE = /^[A-Z]{2}$/;
const MONTH_RE = /^(19|20)\d{2}-(0[1-9]|1[0-2])$/;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const oneOf = <T extends string>(v: unknown, list: readonly { id: T }[]): T | null =>
  list.find((o) => o.id === v)?.id ?? null;

/**
 * Een Owner Report insturen. Alles komt binnen als 'pending'; publiceren pas na
 * controle van het aankoopbewijs. Geeft 503 tot supabase/owner_reports.sql is gedraaid.
 */
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  // Honeypot: echte bezoekers zien dit veld niet. Doe alsof het gelukt is.
  if (str(b.website, 200)) return NextResponse.json({ ok: true });

  const email = str(b.email, 254).toLowerCase();
  const publicName = str(b.publicName, LIMITS.nameMax);
  const state = str(b.state, 2).toUpperCase();
  const bikeSlug = str(b.bikeSlug, 200) || null;
  const bikeText = str(b.bikeText, 120) || null;
  const month = str(b.purchasedMonth, 7);
  const weight = Math.round(Number(b.riderWeightLb));
  const range = Number(b.rangeMi);
  const terrain = oneOf(b.terrain, TERRAIN);
  const assist = oneOf(b.assist, ASSIST);
  const buyAgain = oneOf(b.buyAgain, BUY_AGAIN);
  const problems = str(b.problems, LIMITS.problemsMax) || null;
  const advice = str(b.advice, LIMITS.adviceMax);
  const now = new Date();
  const thisMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;

  const errors: string[] = [];
  if (!EMAIL_RE.test(email)) errors.push('email');
  if (!publicName) errors.push('publicName');
  if (!STATE_RE.test(state)) errors.push('state');
  if (!bikeSlug && !bikeText) errors.push('bike');
  if (!MONTH_RE.test(month) || month > thisMonth) errors.push('purchasedMonth');
  if (!(weight >= LIMITS.weightMin && weight <= LIMITS.weightMax)) errors.push('riderWeightLb');
  if (!(range >= LIMITS.rangeMin && range <= LIMITS.rangeMax)) errors.push('rangeMi');
  if (!terrain) errors.push('terrain');
  if (!assist) errors.push('assist');
  if (!buyAgain) errors.push('buyAgain');
  if (advice.length < LIMITS.adviceMin) errors.push('advice');
  if (b.consent !== true) errors.push('consent');
  if (errors.length) return NextResponse.json({ error: 'invalid', fields: errors }, { status: 400 });

  const db = adminDb();
  if (!db) return NextResponse.json({ error: 'not_ready' }, { status: 503 });

  const { error } = await db.from('owner_reports').insert({
    email,
    public_name: publicName,
    state,
    bike_slug: bikeSlug,
    bike_text: bikeSlug ? null : bikeText,
    purchased_month: month,
    rider_weight_lb: weight,
    terrain,
    assist,
    range_mi: Math.round(range * 10) / 10,
    problems,
    buy_again: buyAgain,
    advice,
    consent_publish: true,
    // Alleen bij het aparte vinkje; anders is het adres er alleen voor de controle.
    notify_results: b.notifyResults === true,
  });
  if (isMissingTable(error)) return NextResponse.json({ error: 'not_ready' }, { status: 503 });
  if (error) return NextResponse.json({ error: 'server' }, { status: 500 });

  // Seintje naar de beheerder (no-op zonder BREVO_API_KEY of ADMIN_EMAIL).
  const admin = process.env.ADMIN_EMAIL;
  if (admin) {
    try {
      await sendEmail({
        to: [{ email: admin }],
        subject: `New Owner Report: ${bikeSlug ?? bikeText}`,
        htmlContent: `<p>New report from ${escapeHtml(publicName)} (${state}), ${weight} lb, ${range} mi, ${terrain}, ${assist}.</p><p>${escapeHtml(advice)}</p><p>Check proof of purchase, then set status to approved in Supabase.</p>`,
      });
    } catch {
      // Het rapport is opgeslagen; een mislukte melding mag de inzending niet laten falen.
    }
  }

  return NextResponse.json({ ok: true });
}
