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
      }
    ],
  },
  async redirects() {
    // URLs in plain English (2026-11-30). Old Dutch slugs (overzicht, vergelijk,
    // fietsen) and the old /e-bikes/* paths redirect permanently.
    return [
      { source: '/fietsen', destination: '/bikes', permanent: true },
      { source: '/fietsen/:path*', destination: '/bikes/:path*', permanent: true },
      { source: '/e-bikes', destination: '/bikes', permanent: true },
      { source: '/e-bikes/overzicht', destination: '/bikes', permanent: true },
      { source: '/e-bikes/vergelijk', destination: '/compare', permanent: true },
      // BestBikeForMe 2.0: the 6-question quiz became the 3-question Fit Check
      { source: '/e-bikes/quiz', destination: '/fit-check', permanent: true },
      { source: '/e-bikes/:brand/:model', destination: '/bikes/:brand/:model', permanent: true },
      // Folded into the e-bike laws guide (2026-11-30)
      { source: '/blog/ebike-classes-explained', destination: '/blog/ebike-laws', permanent: true },
      { source: '/blog/how-fast-do-ebikes-go', destination: '/blog/ebike-laws', permanent: true },
      { source: '/how-we-test', destination: '/how-we-check', permanent: true },
      { source: '/how-we-score', destination: '/how-we-check', permanent: true },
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
