'use client';

import { useCallback, useSyncExternalStore } from 'react';
import type { EBike } from './types';

/**
 * Saved bikes: kept in the visitor's browser (localStorage), shown in the left
 * rail and on /saved. We keep the price at the moment of saving so /saved can
 * show "dropped $X since you saved it", and price alerts can compare against it.
 */

export interface SavedBike {
  slug: string;
  brand: string;
  model: string;
  price: number; // price when saved
  image?: string;
  savedAt: string; // ISO
}

interface SavedState {
  items: SavedBike[];
  /** Email that has price alerts on, if the visitor signed up. */
  alertsEmail?: string;
}

const KEY = 'bbfm.saved.v1';
const EMPTY: SavedState = { items: [] };
let cache: SavedState | undefined;
const listeners = new Set<() => void>();

function read(): SavedState {
  if (cache === undefined) {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? (JSON.parse(raw) as SavedState) : EMPTY;
      cache = { items: Array.isArray(parsed.items) ? parsed.items : [], alertsEmail: parsed.alertsEmail };
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

function write(next: SavedState) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: saving still works for this visit
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const serverSnapshot = (): SavedState | null => null;

export function toSavedBike(bike: EBike): SavedBike {
  return {
    slug: bike.slug,
    brand: bike.brand,
    model: bike.model,
    price: bike.price,
    image: bike.images?.[0],
    savedAt: new Date().toISOString(),
  };
}

export function useSaved() {
  const snap = useSyncExternalStore<SavedState | null>(subscribe, read, serverSnapshot);
  const state = snap ?? EMPTY;

  const isSaved = useCallback((slug: string) => state.items.some((i) => i.slug === slug), [state.items]);

  const toggle = useCallback((bike: SavedBike) => {
    const cur = read();
    const exists = cur.items.some((i) => i.slug === bike.slug);
    write({ ...cur, items: exists ? cur.items.filter((i) => i.slug !== bike.slug) : [bike, ...cur.items] });
    return !exists;
  }, []);

  const remove = useCallback((slug: string) => {
    const cur = read();
    write({ ...cur, items: cur.items.filter((i) => i.slug !== slug) });
  }, []);

  /** Undo for remove: put the bike back where it was, with its saved price and date. */
  const restore = useCallback((bike: SavedBike, index: number) => {
    const cur = read();
    if (cur.items.some((i) => i.slug === bike.slug)) return;
    const items = [...cur.items];
    items.splice(Math.min(Math.max(index, 0), items.length), 0, bike);
    write({ ...cur, items });
  }, []);

  const setAlertsEmail = useCallback((email: string | undefined) => {
    write({ ...read(), alertsEmail: email });
  }, []);

  return {
    ready: snap !== null,
    items: state.items,
    alertsEmail: state.alertsEmail,
    isSaved,
    toggle,
    remove,
    restore,
    setAlertsEmail,
  };
}
