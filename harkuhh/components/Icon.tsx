/**
 * BestBikeForMe iconenset, Asphalt and Signal. Zie DESIGN.md, sectie 6.
 *
 * - 24px grid, currentColor, geen fill (behalve een "aan"-staat zoals een opgeslagen bladwijzer).
 * - Lijndikte 2 voor UI, 2.5 voor pijlen en tekens, 3 voor het vinkje. Strak, zoals verkeersborden:
 *   geen ronde caps.
 * - Kleur volgt de betekenis: highway green = gecontroleerd, signal orange = aandachtspunt,
 *   gravel = onbekend. Nooit oranje als decoratie.
 * - Decoratief = aria-hidden (standaard). Draagt het icoon zelf de betekenis, geef dan `title`.
 * - Nieuw icoon nodig? Voeg het hier toe, nooit een losse inline <svg> in een component.
 */
import type { ReactNode, SVGProps } from 'react';

type Def = { body: ReactNode; stroke: number };

const ICONS = {
  check: { stroke: 3, body: <path d="M5 12l4 4L19 7" /> },
  warn: { stroke: 2.5, body: <><path d="M12 3l9 17H3z" /><path d="M12 10v4M12 17v.5" /></> },
  unknown: { stroke: 2.5, body: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6M12 17v.5" /></> },
  'arrow-right': { stroke: 2.5, body: <path d="M5 12h14M13 6l6 6-6 6" /> },
  'arrow-left': { stroke: 2.5, body: <path d="M19 12H5M11 6l-6 6 6 6" /> },
  external: { stroke: 2.5, body: <path d="M7 17L17 7M9 7h8v8" /> },
  'chevron-down': { stroke: 2.5, body: <path d="M6 9l6 6 6-6" /> },
  plus: { stroke: 2.5, body: <path d="M12 5v14M5 12h14" /> },
  close: { stroke: 2.2, body: <path d="M6 6l12 12M18 6L6 18" /> },
  menu: { stroke: 2.2, body: <path d="M4 7h16M4 12h16M4 17h16" /> },
  bookmark: { stroke: 2, body: <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" /> },
  bell: { stroke: 2, body: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></> },
  'map-pin': { stroke: 2.2, body: <><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></> },
  filter: { stroke: 2, body: <><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></> },
  compare: { stroke: 2, body: <path d="M4 7h14l-3-3M20 17H6l3 3" /> },
  search: { stroke: 2, body: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></> },
  sun: { stroke: 2, body: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></> },
  moon: { stroke: 2, body: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /> },
  reset: { stroke: 2, body: <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" /> },
  shield: { stroke: 2, body: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></> },
  battery: { stroke: 2, body: <><rect x="2" y="7" width="17" height="10" rx="2" /><path d="M22 11v2M6 10.5v3M10 10.5v3" /></> },
  weight: { stroke: 2, body: <><path d="M6 9h12l2 11H4L6 9z" /><path d="M9.5 9a2.5 2.5 0 1 1 5 0" /></> },
  ruler: { stroke: 2, body: <path d="M8 3h6v18H8zM8 7h3M8 11h4M8 15h3" /> },
  // Busy: a three-quarter ring. Spins with the `spin` class, only after 300 ms (DESIGN.md 8.5).
  loader: { stroke: 2.5, body: <path d="M12 3a9 9 0 1 1-9 9" /> },
  undo: { stroke: 2.5, body: <path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /> },
} satisfies Record<string, Def>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

type IconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  /** Alleen meegeven als het icoon zonder tekst de betekenis draagt. */
  title?: string;
};

export function Icon({ name, size = 20, strokeWidth, title, className, ...rest }: IconProps) {
  const def: Def = ICONS[name];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth ?? def.stroke}
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
      focusable="false"
      {...rest}
    >
      {def.body}
    </svg>
  );
}

/** Het merkfietsje: dezelfde fiets als logo B (brand/logo/bbfm-mark.svg, met zadel
 *  en stuur), met gele wielen. Fit Check-route, lege plekken. Geel met asfalt. */
export function RouteBike({ width = 44, height = 28 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 64 40" fill="none" aria-hidden="true" focusable="false">
      <g stroke="var(--asphalt)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13" cy="27" r="10" fill="var(--signal)" />
        <circle cx="51" cy="27" r="10" fill="var(--signal)" />
        <path d="M45 12 L51 27 M45 12 L43.5 7.5 M41 7.5 H47.5 M24 12 L23 8 M19.5 8 H27 M13 27 L24 12 L45 12 L30 27 Z M24 12 L30 27" />
      </g>
    </svg>
  );
}
