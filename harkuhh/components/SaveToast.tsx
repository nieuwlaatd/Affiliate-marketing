'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useSaved, type SavedBike } from '@/lib/saved';
import ActionToast from '@/components/ActionToast';

/**
 * Feedback after Save / unsave, wherever the Save button sits (results, Browse, profile).
 * SaveButton calls announceSave(); one SaveToastHost (in the Rail, portalled to <body>)
 * shows the toast, so many buttons never stack many toasts.
 */

type SaveEvent =
  | { id: number; kind: 'saved'; bike: SavedBike }
  | { id: number; kind: 'removed'; bike: SavedBike; index: number };

let current: SaveEvent | null = null;
let seq = 0;
const listeners = new Set<() => void>();

function emit(next: SaveEvent | null) {
  current = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

type SaveEventInput = { kind: 'saved'; bike: SavedBike } | { kind: 'removed'; bike: SavedBike; index: number };

export function announceSave(e: SaveEventInput) {
  seq += 1;
  emit({ ...e, id: seq });
}

const GAP = 12;
const EDGE = 24; // bottom-6, dezelfde rand als de compare-balk

/**
 * De compare-balk (ShortlistBar) staat ook fixed onderaan. Zit hij in beeld, dan komt de
 * toast er 12px boven, zodat beide zichtbaar zijn. We meten de buitenste (niet-animerende)
 * laag, zodat de 16px-stijging van toast-in de meting niet verschuift.
 */
function bottomAboveCompareBar(): number {
  const bar = document.querySelector('[aria-label="Comparison shortlist"]');
  if (!bar) return EDGE;
  const outer = (bar.closest('.fixed') as HTMLElement | null) ?? (bar as HTMLElement);
  const r = outer.getBoundingClientRect();
  if (r.height === 0) return EDGE;
  return Math.max(EDGE, Math.round(window.innerHeight - r.top + GAP));
}

function SaveToastView({ event, onDone }: { event: SaveEvent; onDone: () => void }) {
  const { items, restore } = useSaved();
  const [bottom, setBottom] = useState(bottomAboveCompareBar);

  // De balk kan tijdens de toast verschijnen of verdwijnen (Compare tikken, Clear).
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setBottom(bottomAboveCompareBar()));
    };
    const mo = new MutationObserver(update);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const n = items.length;
  return event.kind === 'saved' ? (
    <ActionToast
      id={event.id}
      message="Saved."
      action={{ href: '/saved', label: `View saved bikes (${n})`, icon: 'bookmark' }}
      onDone={onDone}
      bottom={bottom}
    />
  ) : (
    <ActionToast
      id={event.id}
      message="Removed from saved bikes."
      action={{ onClick: () => restore(event.bike, event.index), label: 'Undo', icon: 'undo' }}
      onDone={onDone}
      bottom={bottom}
    />
  );
}

export default function SaveToastHost() {
  const event = useSyncExternalStore(subscribe, () => current, () => null);
  if (!event) return null;
  return createPortal(
    <SaveToastView key={event.id} event={event} onDone={() => current?.id === event.id && emit(null)} />,
    document.body,
  );
}
