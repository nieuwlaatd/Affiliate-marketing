import type { MetadataRoute } from 'next';
import { getAllBikes } from '@/lib/ebike-data';
import { getAllPosts } from '@/lib/blog-data';

const SITE_URL = 'https://bestbikeforme.com';

// 2026-08-22: /vs/* (51 pagina's) en /best-ebikes/* (54 staten) staan op
// noindex en zijn hier verwijderd. Samen waren ze 105 van de 250 URL's in
// deze sitemap en goed voor 70 vertoningen en 0 klikken sinds de lancering.
// Zie de noindex-toelichting in de betreffende page.tsx-bestanden.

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
    { url: `${SITE_URL}/e-bikes`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/e-bikes/overzicht`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/e-bikes/vergelijk`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/stores`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/e-bikes/quiz`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/best-ebikes`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/how-we-test`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/affiliate-disclosure`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/disclaimer`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const bestRoutes: MetadataRoute.Sitemap = BEST_CATEGORIES.map((c) => ({
    url: `${SITE_URL}/best/${c}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  let bikeRoutes: MetadataRoute.Sitemap = [];
  try {
    const bikes = await getAllBikes();
    bikeRoutes = bikes.map((b) => ({
      url: `${SITE_URL}/e-bikes/${b.brand.toLowerCase().replace(/\s+/g, '-')}/${b.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.6,
    }));
  } catch {
    // DB unavailable at build time — static routes still ship
  }

  // Echte publicatie/update-datums: Google vertrouwt lastmod alleen als die
  // niet bij elke build verspringt, en pikt nieuwe posts dan sneller op.
  const blogRoutes: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...bestRoutes, ...blogRoutes, ...bikeRoutes];
}
