'use client';

import React, { useCallback, useSyncExternalStore } from 'react';

/**
 * Compare shortlist (max 3): one store in localStorage, shared by the floating
 * compare bar, every CompareButton and /compare. Same pattern as lib/saved.ts,
 * so a change on one page shows everywhere at once, also across providers.
 */

export interface ShortlistBike {
  slug: string;
  brand: string;
  model: string;
  image?: string;
}

interface ShortlistContextType {
  shortlist: ShortlistBike[];
  isReady: boolean;
  addToShortlist: (bike: ShortlistBike) => void;
  removeFromShortlist: (slug: string) => void;
  isInShortlist: (slug: string) => boolean;
  clearShortlist: () => void;
  /** Undo for clear/remove, or a shared /compare link: set the list as given. */
  restoreShortlist: (list: ShortlistBike[]) => void;
}

const KEY = 'harkuhh_shortlist';
const MAX = 3;
const EMPTY: ShortlistBike[] = [];
let cache: ShortlistBike[] | undefined;
const listeners = new Set<() => void>();

function read(): ShortlistBike[] {
  if (cache === undefined) {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      cache = Array.isArray(parsed) ? (parsed as ShortlistBike[]).filter((b) => b && typeof b.slug === 'string').slice(-MAX) : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

function write(next: ShortlistBike[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: the list still works for this visit
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the list.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = undefined;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

const serverSnapshot = (): ShortlistBike[] | null => null;

/** Kept for the existing layouts; the store itself is global. */
export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useShortlist(): ShortlistContextType {
  const snap = useSyncExternalStore<ShortlistBike[] | null>(subscribe, read, serverSnapshot);
  const shortlist = snap ?? EMPTY;

  const addToShortlist = useCallback((bike: ShortlistBike) => {
    const cur = read();
    if (cur.some((s) => s.slug === bike.slug)) return;
    write([...cur.slice(-(MAX - 1)), bike]); // max 3: the oldest drops off
  }, []);

  const removeFromShortlist = useCallback((slug: string) => {
    write(read().filter((s) => s.slug !== slug));
  }, []);

  const isInShortlist = useCallback((slug: string) => shortlist.some((s) => s.slug === slug), [shortlist]);
  const clearShortlist = useCallback(() => write([]), []);
  const restoreShortlist = useCallback((list: ShortlistBike[]) => write(list.slice(-MAX)), []);

  return { shortlist, isReady: snap !== null, addToShortlist, removeFromShortlist, isInShortlist, clearShortlist, restoreShortlist };
}
