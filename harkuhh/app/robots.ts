import type { MetadataRoute } from 'next';

const SITE_URL = 'https://bestbikeforme.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/go/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
