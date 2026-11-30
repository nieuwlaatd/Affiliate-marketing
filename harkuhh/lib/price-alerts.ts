// Server-only: uses the service role key. Never import from a client component.
import { createClient } from '@supabase/supabase-js';

/**
 * Server-only helpers for price-drop alerts. Uses the service role key, so
 * never import this from a client component. Table: supabase/price_alerts.sql.
 */

export const SITE_URL = 'https://bestbikeforme.com';

/** Only alert when the drop is real: at least $10 and at least 3%. */
export function isRealDrop(baseline: number, now: number): boolean {
  const drop = baseline - now;
  return drop >= 10 && drop / baseline >= 0.03;
}

export function adminDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

/** True when Postgres/PostgREST says the table does not exist yet. */
export function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === '42P01' || error.code === 'PGRST205' || /price_alerts/.test(error.message ?? '') && /does not exist|schema cache/.test(error.message ?? '');
}

export interface PriceRow {
  slug: string;
  brand: string;
  model: string;
  price: number;
  affiliateUrl?: string;
  brandSlug: string;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/** Asphalt and Signal email shell: asphalt header, white card, unsubscribe footer. */
function shell(inner: string, unsubscribeUrl: string): string {
  return `<!doctype html><html><body style="margin:0;background:#EFEEEA;">
<div style="font-family:Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#1D2125;">
  <div style="background:#1D2125;border-radius:14px 14px 0 0;padding:18px 24px;">
    <a href="${SITE_URL}" style="text-decoration:none;"><img src="${SITE_URL}/brand/bbfm-logo-email.png" width="176" height="60" alt="BestBikeForMe" style="display:block;border:0;color:#FFC20E;font:800 22px Helvetica,Arial,sans-serif;"></a>
  </div>
  <div style="height:6px;background:repeating-linear-gradient(90deg,#FFC20E 0 14px,#1D2125 14px 26px);"></div>
  <div style="background:#FFFFFF;border-radius:0 0 14px 14px;padding:28px 24px;">${inner}</div>
  <p style="font-size:12px;line-height:1.6;color:#5B636B;text-align:center;margin-top:20px;">
    You get this because you turned on price-drop alerts for bikes you saved on bestbikeforme.com.<br>
    We may earn a commission if you buy through our links. It never changes our rankings.<br>
    <a href="${unsubscribeUrl}" style="color:#1D2125;">Unsubscribe from all price alerts</a>
  </p>
</div></body></html>`;
}

function bikeRow(b: PriceRow, line: string): string {
  const link = `${SITE_URL}/bikes/${b.brandSlug}/${encodeURIComponent(b.slug)}`;
  return `<tr><td style="padding:12px 0;border-bottom:1px solid #DDE1E4;">
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#5B636B;">${escapeHtml(b.brand)}</div>
    <a href="${link}" style="font-size:18px;font-weight:700;color:#1D2125;text-decoration:none;">${escapeHtml(b.model)}</a>
    <div style="font-size:15px;margin-top:4px;">${line}</div>
  </td></tr>`;
}

export function confirmationEmail(bikes: PriceRow[], unsubscribeUrl: string): { subject: string; html: string } {
  const rows = bikes.map((b) => bikeRow(b, `Now ${usd(b.price)}. We will tell you when it drops.`)).join('');
  return {
    subject: 'Price alerts are on for your saved bikes',
    html: shell(
      `<h1 style="font-size:24px;margin:0 0 8px;">Price alerts are on</h1>
       <p style="font-size:15px;line-height:1.6;margin:0 0 12px;">We will email you when one of these bikes gets cheaper. Nothing else.</p>
       <table style="width:100%;border-collapse:collapse;">${rows}</table>
       <p style="margin:24px 0 0;"><a href="${SITE_URL}/saved" style="display:inline-block;background:#FFC20E;color:#1D2125;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px;border:2px solid #1D2125;">See your saved bikes</a></p>`,
      unsubscribeUrl,
    ),
  };
}

export function dropEmail(drops: { bike: PriceRow; from: number }[], unsubscribeUrl: string): { subject: string; html: string } {
  const first = drops[0];
  const subject =
    drops.length === 1
      ? `${first.bike.brand} ${first.bike.model} dropped ${usd(first.from - first.bike.price)}`
      : `${drops.length} of your saved bikes dropped in price`;
  const rows = drops
    .map((d) => bikeRow(d.bike, `<strong style="color:#0B6E4F;">Now ${usd(d.bike.price)}</strong>, down ${usd(d.from - d.bike.price)} from ${usd(d.from)}.`))
    .join('');
  return {
    subject,
    html: shell(
      `<h1 style="font-size:24px;margin:0 0 8px;">Price drop on your saved bikes</h1>
       <p style="font-size:15px;line-height:1.6;margin:0 0 12px;">Prices change often. Check the brand's site before you buy: the price there is the one that counts.</p>
       <table style="width:100%;border-collapse:collapse;">${rows}</table>
       <p style="margin:24px 0 0;"><a href="${SITE_URL}/saved" style="display:inline-block;background:#FFC20E;color:#1D2125;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px;border:2px solid #1D2125;">See your saved bikes</a></p>`,
      unsubscribeUrl,
    ),
  };
}

/** Current prices for slugs, straight from the catalog table. */
export async function fetchPrices(db: NonNullable<ReturnType<typeof adminDb>>, slugs: string[]): Promise<Map<string, PriceRow>> {
  const map = new Map<string, PriceRow>();
  if (slugs.length === 0) return map;
  const { data, error } = await db.from('ebikes').select('slug, brand, model, price_usd, price, available').in('slug', slugs);
  if (error || !data) return map;
  for (const r of data as Record<string, unknown>[]) {
    if (r.available === false) continue;
    const price = Number(r.price_usd ?? r.price);
    if (!price) continue;
    const brand = String(r.brand);
    map.set(String(r.slug), { slug: String(r.slug), brand, model: String(r.model), price, brandSlug: brand.toLowerCase().replace(/\s+/g, '-') });
  }
  return map;
}
