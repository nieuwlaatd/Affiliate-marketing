'use client';

/**
 * Per-digit blur roll (DESIGN.md, Motion: "Tekst en getallen die veranderen").
 * - Alleen cijfers die veranderen rollen; de rest staat stil.
 * - De waarde bepaalt de richting: groter = omhoog, kleiner = omlaag (ook bij een carry).
 * - Geen overflow:hidden, geen wachtrij. Reduced motion: cross-fade in place (globals.css).
 * - Screenreaders krijgen de volledige tekst; de cellen zijn aria-hidden.
 * Geen animatie bij de eerste render: alleen echte wijzigingen bewegen.
 */
import { useState } from 'react';

type Props = {
  value: number;
  format?: (n: number) => string;
  className?: string;
};

const defaultFormat = (n: number) => n.toLocaleString('en-US');

export default function RollingNumber({ value, format = defaultFormat, className }: Props) {
  const [s, setS] = useState({ cur: value, prev: value, n: 0 });
  // Afgeleide state tijdens render (React-patroon): nieuwe waarde → nieuwe wijziging.
  if (s.cur !== value) setS({ cur: value, prev: s.cur, n: s.n + 1 });

  const text = format(s.cur);
  const prevText = format(s.prev);
  const dir = s.cur >= s.prev ? 'up' : 'down';
  const slots = Math.max(text.length, prevText.length);

  // Cellen van rechts geteld, zodat eenheden altijd eenheden vervangen.
  const cells = Array.from({ length: slots }, (_, k) => {
    const fromRight = slots - 1 - k;
    const ch = text.charAt(text.length - 1 - fromRight);
    const prevCh = prevText.charAt(prevText.length - 1 - fromRight);
    return { ch, prevCh, changed: s.n > 0 && ch !== prevCh, fromRight };
  });

  return (
    <span className={`rolling-number ${className ?? ''}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {cells.map(({ ch, prevCh, changed, fromRight }) =>
          !ch && !changed ? null : (
            <span key={fromRight} className="cell">
              {ch && (
                <span key={changed ? `${ch}-${s.n}` : `${ch}-still`} className={`glyph ${changed ? `in-${dir}` : ''}`}>
                  {ch}
                </span>
              )}
              {changed && prevCh && (
                <span key={`out-${prevCh}-${s.n}`} className={`glyph glyph-out out-${dir}`}>
                  {prevCh}
                </span>
              )}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
