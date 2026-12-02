'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/Icon';

export type ToastAction =
  | { href: string; label: string; icon?: IconName; onClick?: never }
  | { onClick: () => void; label: string; icon?: IconName; href?: never };

export interface ActionToastProps {
  /** Changes for every new action, so a second save restarts the toast. Render with key={id}. */
  id: string | number;
  message: string;
  action: ToastAction;
  onDone: () => void;
  /** At least 5 s for a toast with an action. */
  duration?: number;
  /** Distance from the bottom edge in px, so the toast can sit above the compare bar. */
  bottom?: number;
}

/**
 * Asphalt toast with one action: a link ("View saved bikes") or a button ("Undo").
 * Same build as UndoToast (DESIGN.md 7, 8.5): toast-in / toast-out, the timer pauses
 * under the cursor, while focused and when the tab is hidden.
 */
export default function ActionToast({ id, message, action, onDone, duration = 6000, bottom = 24 }: ActionToastProps) {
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

  // Niveau 3 op asfalt (pill met lichte rand), nooit geel: de toast is geen primaire CTA.
  const actionClass =
    'press inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full border-2 border-[var(--on-asphalt)] px-4 font-bold hover:bg-[var(--asphalt-hover)]';
  const content = (
    <>
      {action.icon && <Icon name={action.icon} size={16} />}
      {action.label}
    </>
  );

  return (
    // Buitenste laag positioneert, binnenste laag animeert (zelfde opbouw als de compare-balk).
    <div className="fixed inset-x-0 z-[60] flex justify-center px-4" style={{ bottom }} role="status" aria-live="polite">
      <div
        className={`${leaving ? 'toast-out' : 'toast-in'} flex w-full max-w-md items-center justify-between gap-4 rounded-[16px] bg-[var(--asphalt)] py-2.5 pl-5 pr-2.5 text-[15px] text-[var(--on-asphalt)] shadow-[var(--lift-shadow)]`}
        onAnimationEnd={() => leaving && onDone()}
        onPointerEnter={pause}
        onPointerLeave={resume}
        onFocus={pause}
        onBlur={resume}
      >
        <span className="min-w-0">{message}</span>
        {action.href ? (
          <Link href={action.href} onClick={() => setLeaving(true)} className={actionClass}>
            {content}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              action.onClick?.();
              setLeaving(true);
            }}
            className={actionClass}
          >
            {content}
          </button>
        )}
      </div>
    </div>
  );
}
