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
 *
 * Crawlers (2026-12-08): in the first five days every logged hit was a crawler
 * following the plain href (203 of 203, robots.txt ignored). A hit only counts
 * as a person when the click handler in AffiliateLink added a cid, or the
 * browser says the navigation was started by a user (Sec-Fetch-User). Anything
 * else is logged as channel "crawler" and goes to the store without our code,
 * so the affiliate programs do not see junk traffic under our name.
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
  const ua = req.headers.get('user-agent') ?? '';
  const knownBot = BOT.test(ua);
  const person = !knownBot && (!!clean(sp.get('cid'), '') || req.headers.get('sec-fetch-user') === '?1');

  const channel = person ? clean(sp.get('ch'), 'unknown') : 'crawler';
  const source = clean(sp.get('src'), 'other');
  const cta = clean(sp.get('cta'), '');
  const cid = clean(sp.get('cid'), '') || crypto.randomUUID().slice(0, 8);
  const subId = `${channel}_${source}_${cid}`;
  const tagged = person && !!bike.affiliateTagged;
  const dest = tagged ? withSubId(bike.affiliateUrl, subId) : person ? bike.affiliateUrl : bike.storeUrl || bike.affiliateUrl;

  if (!knownBot) {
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
