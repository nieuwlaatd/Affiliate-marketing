'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Async button timing (charles-ux-animation, DESIGN.md 8.5):
 * the button disables at once, but the busy state only shows after 300 ms,
 * and once shown it stays at least 500 ms, so a fast answer never flickers.
 */
export function useDelayedPending(pending: boolean, delay = 300, minShown = 500): boolean {
  const [shown, setShown] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    let t: number | undefined;
    if (pending) {
      t = window.setTimeout(() => {
        shownAt.current = Date.now();
        setShown(true);
      }, delay);
    } else if (shown) {
      const left = Math.max(0, minShown - (Date.now() - shownAt.current));
      t = window.setTimeout(() => setShown(false), left);
    }
    return () => window.clearTimeout(t);
  }, [pending, shown, delay, minShown]);

  return shown;
}
