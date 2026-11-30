'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import type { RideProfile } from './ride';

/**
 * "Your ride" store: the Fit Check answers, kept in localStorage and shared by
 * the left rail, the Fit Check and the results. An external store (instead of
 * useState + useEffect) so every component reads the same value without
 * cascading renders. On the server and during hydration the value is null:
 * render a neutral state until `ready`.
 */

const KEY = 'bbfm.ride.v1';
const EMPTY: RideProfile = {};
let cache: RideProfile | undefined;
const listeners = new Set<() => void>();

function read(): RideProfile {
  if (cache === undefined) {
    try {
      const saved = localStorage.getItem(KEY);
      cache = saved ? (JSON.parse(saved) as RideProfile) : EMPTY;
    } catch {
      cache = EMPTY; // private mode or a corrupt value: start empty
    }
  }
  return cache;
}

function write(next: RideProfile) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: the ride still works for this visit
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getServerSnapshot = (): RideProfile | null => null;

interface RideContextValue {
  ride: RideProfile;
  /** False on the server and during hydration, before localStorage is read. */
  ready: boolean;
  setRide: (patch: Partial<RideProfile>) => void;
  resetRide: () => void;
}

const RideContext = createContext<RideContextValue | undefined>(undefined);

export function RideProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore<RideProfile | null>(subscribe, read, getServerSnapshot);
  const setRide = useCallback((patch: Partial<RideProfile>) => write({ ...read(), ...patch }), []);
  const resetRide = useCallback(() => write(EMPTY), []);
  const value = useMemo(
    () => ({ ride: snapshot ?? EMPTY, ready: snapshot !== null, setRide, resetRide }),
    [snapshot, setRide, resetRide],
  );
  return <RideContext.Provider value={value}>{children}</RideContext.Provider>;
}

export function useRide(): RideContextValue {
  const ctx = useContext(RideContext);
  if (!ctx) throw new Error('useRide must be used inside RideProvider');
  return ctx;
}
