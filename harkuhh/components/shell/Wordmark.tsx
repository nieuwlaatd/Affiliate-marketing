/**
 * Logo B, "Road Sign": the bike on a yellow diamond sign, wordmark in caps on two lines.
 * Geometry from brand/logo/bbfm-mark.svg. Below 64 px the brand guide uses the compact
 * mark (heavier strokes, no inner ring), the same one as the Open Graph lockup. Saddle and
 * handlebar stay in at every size.
 * The text stays live type in the display font, so it follows currentColor.
 */
const SIZES = {
  md: { mark: 40, text: 'text-[19px]', gap: 'gap-2' },
  lg: { mark: 54, text: 'text-[25px]', gap: 'gap-3' },
} as const;

export function SignMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="3 3 94 94"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="16" y="16" width="68" height="68" rx="9" transform="rotate(45 50 50)" fill="#FFC20E" stroke="#1D2125" strokeWidth="5" />
      <g transform="translate(25 32) scale(0.78)" stroke="#1D2125" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5.5">
        <circle cx="13" cy="27" r="10" />
        <circle cx="51" cy="27" r="10" />
        <path d="M45 12 L51 27 M45 12 L43.5 7.5 M41 7.5 H47.5 M24 12 L23 8 M19.5 8 H27 M13 27 L24 12 L45 12 L30 27 Z M24 12 L30 27" />
      </g>
    </svg>
  );
}

export default function Wordmark({
  size = 'md',
  className = '',
}: {
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const s = SIZES[size];
  return (
    <span className={`flex items-center ${s.gap} ${className}`}>
      <SignMark size={s.mark} />
      <span className={`font-display flex flex-col !leading-[0.86] ${s.text}`}>
        <span>Best Bike</span>
        <span>For Me</span>
      </span>
    </span>
  );
}
