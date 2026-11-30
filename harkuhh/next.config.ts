import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'engwe-bikes-eu.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
      },
      {
        protocol: 'http',
        hostname: 'engwe-bikes-eu.com',
      },
      {
        protocol: 'https',
        hostname: 'duotts.com',
      },
      {
        protocol: 'https',
        hostname: 'www.samebike.com',
      },
      {
        protocol: 'https',
        hostname: 'samebike.com',
      },
      {
        protocol: 'https',
        hostname: 'dyucycle.com',
      },
      {
        protocol: 'https',
        hostname: 'vtuviaebike.com',
      },
      // Catalogusuitbreiding 2026-11-30: merken die niet via cdn.shopify.com hosten.
      // Hun fietsen gaan pas naar Supabase als deze config in productie staat.
      {
        protocol: 'https',
        hostname: 'ride1up.com',
      },
      {
        protocol: 'https',
        hostname: 'www.ternbicycles.com',
      },
      {
        protocol: 'https',
        hostname: 'resources.specialized.com',
      },
      {
        protocol: 'https',
        hostname: 'media.trekbikes.com',
      },
      // Tweede ronde (2026-11-30). Gedeelde CDN's alleen op het pad van dat merk.
      { protocol: 'https', hostname: 'www.addmotor.com', pathname: '/u_file/**' },
      { protocol: 'https', hostname: 'images.ctfassets.net', pathname: '/ogr4ifihl2yh/**' }, // Sixthreezero
      { protocol: 'https', hostname: 'resource.pon.bike', pathname: '/by/transform/**' }, // Gazelle
      { protocol: 'https', hostname: 'images2.giant-bicycles.com' }, // Giant en Liv
      { protocol: 'https', hostname: 'embed.widencdn.net', pathname: '/img/dorelrl/**' }, // Cannondale
      { protocol: 'https', hostname: 'yubabikes.com', pathname: '/wp-content/uploads/**' },
      { protocol: 'https', hostname: 'bennobikes.com', pathname: '/wp-content/uploads/**' },
      { protocol: 'https', hostname: 'cdn11.bigcommerce.com', pathname: '/s-y6rxtt0m81/**' }, // Brompton
    ],
  },
  async redirects() {
    // URLs in plain English (2026-11-30). Old Dutch slugs (overzicht, vergelijk,
    // fietsen) and the old /e-bikes/* paths redirect with an explicit 301.
    // Full old-to-new URL map: NIEUWE-SITE-STRUCTUUR.md (repo root).
    return [
      { source: '/fietsen', destination: '/bikes', statusCode: 301 },
      { source: '/fietsen/:path*', destination: '/bikes/:path*', statusCode: 301 },
      { source: '/e-bikes', destination: '/bikes', statusCode: 301 },
      { source: '/e-bikes/overzicht', destination: '/bikes', statusCode: 301 },
      { source: '/e-bikes/vergelijk', destination: '/compare', statusCode: 301 },
      // BestBikeForMe 2.0: the 6-question quiz became the 3-question Fit Check
      { source: '/e-bikes/quiz', destination: '/fit-check', statusCode: 301 },
      { source: '/e-bikes/:brand/:model', destination: '/bikes/:brand/:model', statusCode: 301 },
      // Old brand-only or unknown /e-bikes/* paths never had a page: send them to Browse.
      { source: '/e-bikes/:path*', destination: '/bikes', statusCode: 301 },
      // Folded into the e-bike laws guide (2026-11-30)
      { source: '/blog/ebike-classes-explained', destination: '/blog/ebike-laws', statusCode: 301 },
      { source: '/blog/how-fast-do-ebikes-go', destination: '/blog/ebike-laws', statusCode: 301 },
      { source: '/how-we-test', destination: '/how-we-check', statusCode: 301 },
      { source: '/how-we-score', destination: '/how-we-check', statusCode: 301 },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
