// Standaard deelafbeelding: app/opengraph-image.png (bron: brand/og/og-home.html).
// De root krijgt hem via de bestandsconventie. Een pagina die zelf `openGraph` zet,
// vervangt het hele object van de root layout en verliest hem dan; geef hem daar mee.
export const DEFAULT_OG_IMAGE = {
  url: '/opengraph-image.png',
  width: 1200,
  height: 630,
  alt: 'Best Bike For Me: find the e-bike that fits you.',
};
