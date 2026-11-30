import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/blog-data';
import { getAllBikes } from '@/lib/ebike-data';
import { INDEXABLE_BEST, INDEXABLE_BIKES, NOINDEX_POSTS } from '@/lib/seo-index';

const SITE_URL = 'https://bestbikeforme.com';

// 2026-08-22: /vs/* (51 pagina's) en /best-ebikes/* (54 staten) staan op
// noindex en zijn hier verwijderd. Samen waren ze 105 van de 250 URL's in
// deze sitemap en goed voor 70 vertoningen en 0 klikken sinds de lancering.
// 2026-11-30: /vs/* en /best-ebikes/* geven nu 410 Gone (lib/gone.ts).
// Bike-detailpagina's (~109, templated catalogus-output) staan op noindex en
// zijn hier ook verwijderd. Zie SEO-RECOVERY-ANALYSE.md in de repo-root.

const BEST_CATEGORIES = [
  'ebikes-under-1000',
  'ebikes-under-1500',
  'commuter-ebikes',
  'folding-ebikes',
  'cargo-ebikes',
  'class-3-ebikes',
  'ebikes-for-seniors',
  'fat-tire-ebikes',
  'long-range-ebikes',
  'ebikes-under-2000',
  'step-through-ebikes',
  'off-road-ebikes',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/bikes`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/compare`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/fit-check`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/how-we-check`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/blog/ebike-laws`, lastModified: new Date('2026-11-30'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/affiliate-disclosure`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/disclaimer`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const bestRoutes: MetadataRoute.Sitemap = BEST_CATEGORIES.filter((c) => INDEXABLE_BEST.includes(c)).map((c) => ({
    url: `${SITE_URL}/best/${c}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Echte publicatie/update-datums: Google vertrouwt lastmod alleen als die
  // niet bij elke build verspringt, en pikt nieuwe posts dan sneller op.
  const blogRoutes: MetadataRoute.Sitemap = getAllPosts().filter((post) => !NOINDEX_POSTS.includes(post.slug)).map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  // Alleen profielen met eigen inhoud (INDEXABLE_BIKES); de rest is noindex.
  const bikeRoutes: MetadataRoute.Sitemap = INDEXABLE_BIKES.length
    ? (await getAllBikes())
        .filter((b) => INDEXABLE_BIKES.includes(b.slug))
        .map((b) => ({
          url: `${SITE_URL}/bikes/${b.brand.toLowerCase().replace(/\s+/g, '-')}/${b.slug}`,
          lastModified: new Date(b.checksVerifiedAt ?? b.updatedAt ?? now),
          changeFrequency: 'monthly',
          priority: 0.7,
        }))
    : [];

  return [...staticRoutes, ...bestRoutes, ...blogRoutes, ...bikeRoutes];
}
