export const PRIMARY_NAV = [
  { href: '/fit-check', label: 'Find my e-bike', primary: true },
  { href: '/e-bikes/overzicht', label: 'Browse bikes' },
  { href: '/e-bikes/vergelijk', label: 'Compare' },
  { href: '/blog', label: 'Guides' },
  { href: '/how-we-check', label: 'How we check' },
];

export const GUIDE_LINKS = [
  { href: '/blog/how-to-choose-an-electric-bike', label: 'How to choose' },
  { href: '/blog/best-ebikes-for-heavy-riders', label: 'Payload for heavy riders' },
  { href: '/blog/ebike-classes-explained', label: 'E-bike classes and laws' },
];

/** Where each "Your ride" row sends you to change it. */
export const RIDE_EDIT = {
  budget: '/fit-check?step=budget',
  use: '/fit-check?step=use',
  you: '/fit-check?step=you',
  state: '/fit-check/results#refine',
};
