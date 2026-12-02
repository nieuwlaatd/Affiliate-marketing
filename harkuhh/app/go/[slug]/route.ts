import { after, NextResponse, type NextRequest } from 'next/server';
import { getBikeBySlug, withSubId } from '@/lib/ebike-data';
import { adminDb } from '@/lib/price-alerts';

/**
 * /go/[slug]: every outbound "Check price" click goes through here
 * (GROEIPLAN-2026-12.md, Spoor 0).
 *
 * 1. Looks the bike up and redirects to its own affiliate URL only, so this is
 *    never an open redirect.
 * 2. Adds a subID (<channel>_<source>_<cid>) for the network: Awin clickref,
 *    Impact subId1, AvantLink ctc, Rakuten u1. A sale in a dashboard can then
 *    be traced to Fit Check, mail or video.
 * 3. Logs the click server-side in `affiliate_clicks` (supabase/affiliate_clicks.sql)
 *    after the response, so ad blockers that block PostHog do not hide it.
 *
 * Query: ch (channel), src (button location), cta, cid (click id from the
 * browser, also in the PostHog event). All optional.
 */

const BOT = /bot|crawl|spider|slurp|preview|fetch|monitor|headless|lighthouse/i;

/** Lowercase [a-z0-9-], max 24 chars: safe for a subID and a log column. */
function clean(v: string | null, fallback: string): string {
  const s = (v ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
  return s || fallback;
}

export async function GET(req: NextRequest, ctx: RouteContext<'/go/[slug]'>) {
  const { slug } = await ctx.params;
  const bike = await getBikeBySlug(decodeURIComponent(slug));

  if (!bike?.affiliateUrl) {
    return NextResponse.redirect(new URL('/bikes', req.url), 302);
  }

  const sp = req.nextUrl.searchParams;
  const channel = clean(sp.get('ch'), 'unknown');
  const source = clean(sp.get('src'), 'other');
  const cta = clean(sp.get('cta'), '');
  const cid = clean(sp.get('cid'), '') || crypto.randomUUID().slice(0, 8);
  const subId = `${channel}_${source}_${cid}`;
  const tagged = !!bike.affiliateTagged;
  const dest = tagged ? withSubId(bike.affiliateUrl, subId) : bike.affiliateUrl;

  const ua = req.headers.get('user-agent') ?? '';
  if (!BOT.test(ua)) {
    after(async () => {
      const db = adminDb();
      if (!db) return;
      let destHost: string | null = null;
      try {
        destHost = new URL(dest).hostname;
      } catch {}
      // A missing table (SQL not run yet) only means no log; the redirect already went out.
      await db.from('affiliate_clicks').insert({
        cid,
        sub_id: subId,
        slug: bike.slug,
        brand: bike.brand,
        tagged,
        dest_host: destHost,
        channel,
        source,
        cta: cta || null,
        country: req.headers.get('x-vercel-ip-country'),
      });
    });
  }

  const res = NextResponse.redirect(dest, 302);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
