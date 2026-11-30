'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';

export interface UndoToastProps {
  /** Changes for every new action, so a second remove restarts the toast. */
  id: string | number;
  message: string;
  onUndo: () => void;
  onDone: () => void;
  /** At least 5 s for a toast with an action. */
  duration?: number;
}

/**
 * Optimistic remove with Undo, instead of a confirm dialog (DESIGN.md 7, 8.5).
 * Rises 16 px from the bottom edge (toast-in), leaves with toast-out.
 * The timer pauses under the cursor, while focused and when the tab is hidden.
 * Render it with key={id}, so a new action starts a fresh toast.
 */
export default function UndoToast({ id, message, onUndo, onDone, duration = 6000 }: UndoToastProps) {
  const [leaving, setLeaving] = useState(false);
  const left = useRef(duration);
  const startedAt = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const paused = useRef(false);

  useEffect(() => {
    left.current = duration;
    const start = () => {
      if (paused.current || document.hidden) return;
      startedAt.current = Date.now();
      timer.current = window.setTimeout(() => setLeaving(true), left.current);
    };
    const stop = () => {
      window.clearTimeout(timer.current);
      left.current -= Date.now() - startedAt.current;
    };
    const onVis = () => (document.hidden ? stop() : start());
    start();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearTimeout(timer.current);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [id, duration]);

  const pause = () => {
    if (paused.current) return;
    paused.current = true;
    window.clearTimeout(timer.current);
    left.current -= Date.now() - startedAt.current;
  };
  const resume = () => {
    if (!paused.current) return;
    paused.current = false;
    startedAt.current = Date.now();
    timer.current = window.setTimeout(() => setLeaving(true), Math.max(1500, left.current));
  };

  return (
    // Buitenste laag positioneert, binnenste laag animeert (zelfde opbouw als de compare-balk).
    <div className="fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4" role="status" aria-live="polite">
      <div
        className={`${leaving ? 'toast-out' : 'toast-in'} flex w-full max-w-md items-center justify-between gap-4 rounded-[16px] bg-[var(--asphalt)] py-2.5 pl-5 pr-2.5 text-[15px] text-[var(--on-asphalt)] shadow-[var(--lift-shadow)]`}
        onAnimationEnd={() => leaving && onDone()}
        onPointerEnter={pause}
        onPointerLeave={resume}
        onFocus={pause}
        onBlur={resume}
      >
        <span className="min-w-0">{message}</span>
        <button
          type="button"
          onClick={() => {
            onUndo();
            setLeaving(true);
          }}
          className="press inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full border-2 border-[var(--on-asphalt)] px-4 font-bold hover:bg-[var(--asphalt-hover)]"
        >
          <Icon name="undo" size={16} />
          Undo
        </button>
      </div>
    </div>
  );
}
