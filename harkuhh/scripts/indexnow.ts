/**
 * IndexNow: meldt nieuwe of gewijzigde URL's direct bij Bing (en Yandex, Seznam,
 * Naver). Bing is sinds de Google-suppressie ons belangrijkste zoekkanaal en voedt
 * ook Copilot en deels ChatGPT-search.
 *
 * Gebruik (pas NA een deploy, de keyfile moet live staan):
 *   npm run indexnow                      -> alle URL's uit de live sitemap
 *   npm run indexnow -- /blog/my-new-post -> alleen deze pad(en)
 *
 * De key staat in public/<key>.txt. Een nieuwe key? Maak een nieuw bestand met
 * 32 hex-tekens als naam en inhoud, en pas KEY hieronder aan.
 */

const SITE = 'https://bestbikeforme.com';
const HOST = 'bestbikeforme.com';
const KEY = 'e4765fe17d4c4da92dc0cbf660fc545d';

async function sitemapUrls(): Promise<string[]> {
  const res = await fetch(`${SITE}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap: HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

async function main() {
  const args = process.argv.slice(2);
  const urls = args.length
    ? args.map((p) => (p.startsWith('http') ? p : `${SITE}${p.startsWith('/') ? p : `/${p}`}`))
    : await sitemapUrls();
  const own = urls.filter((u) => new URL(u).host === HOST);
  if (own.length === 0) throw new Error('Geen URL\'s van bestbikeforme.com om te melden.');

  // Eerst checken of de keyfile live staat; anders weigert IndexNow de melding (403).
  const keyRes = await fetch(`${SITE}/${KEY}.txt`);
  if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
    throw new Error(`Keyfile ${SITE}/${KEY}.txt staat nog niet live. Eerst deployen.`);
  }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: own.slice(0, 10000) }),
  });
  // 200 = ontvangen, 202 = ontvangen en key wordt nog gecontroleerd.
  console.log(`IndexNow: HTTP ${res.status} voor ${own.length} URL's`);
  if (res.status >= 400) {
    console.error(await res.text());
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
