/**
 * "Your ride": the visitor's Fit Check answers. They live in the left rail and
 * act as filters across the site. Pure data and helpers, safe on server and
 * client. State lives in lib/ride-context.tsx.
 */

export type BudgetId = 'u500' | '500-1000' | '1000-1500' | '1500-2500' | '2500plus' | 'unsure';
export type UseId = 'fun' | 'town' | 'commute' | 'hills' | 'hauling' | 'trails' | 'hunting';
export type FramePref = 'any' | 'step-through' | 'step-over';
export type ThrottlePref = 'any' | 'yes' | 'no';
export type RiderId = 'me' | 'teen';

export interface RideProfile {
  budget?: BudgetId;
  use?: UseId;
  heightIn?: number; // total inches
  weightLb?: number; // rider plus what they carry
  state?: string; // two-letter abbreviation
  distance?: number; // miles per ride
  stairs?: boolean; // carries it up stairs or stores it in a small space
  frame?: FramePref;
  throttle?: ThrottlePref;
  rider?: RiderId;
}

export const BUDGETS: { id: BudgetId; label: string; hint: string; min: number; max: number }[] = [
  { id: 'u500', label: 'Under $500', hint: 'Possible, with care', min: 0, max: 500 },
  { id: '500-1000', label: '$500 to $1,000', hint: 'Most popular starting point', min: 500, max: 1000 },
  { id: '1000-1500', label: '$1,000 to $1,500', hint: 'Where quality jumps', min: 1000, max: 1500 },
  { id: '1500-2500', label: '$1,500 to $2,500', hint: 'Better parts, better service', min: 1500, max: 2500 },
  { id: '2500plus', label: '$2,500+', hint: 'Shop brands, mid-drive motors', min: 2500, max: 100000 },
  { id: 'unsure', label: 'Not sure', hint: "Show me what's worth it", min: 0, max: 100000 },
];

export const USES: { id: UseId; label: string; hint: string }[] = [
  { id: 'fun', label: 'Fun and fitness', hint: 'Weekend rides, staying active' },
  { id: 'town', label: 'Getting around town', hint: 'Errands, coffee, the park' },
  { id: 'commute', label: 'Commuting', hint: 'To work, most days' },
  { id: 'hills', label: 'Hills', hint: 'Steep streets or long climbs' },
  { id: 'hauling', label: 'Hauling kids or gear', hint: 'Child seat, groceries, cargo' },
  { id: 'trails', label: 'Trails and off-road', hint: 'Gravel, dirt, sand' },
  { id: 'hunting', label: 'Hunting', hint: 'Quiet, rugged, carries gear' },
];

export const DISTANCES = [5, 10, 15, 20, 30, 40];

export function budgetOf(id?: BudgetId) {
  return BUDGETS.find((b) => b.id === id);
}

export function useOf(id?: UseId) {
  return USES.find((u) => u.id === id);
}

export function formatHeight(totalIn?: number): string | undefined {
  if (!totalIn) return undefined;
  return `${Math.floor(totalIn / 12)}'${totalIn % 12}"`;
}

/** The three required answers are set: the Fit Check can show results. */
export function isComplete(r: RideProfile): boolean {
  return !!r.budget && !!r.use && !!r.heightIn && !!r.weightLb;
}

export function answeredCount(r: RideProfile): number {
  return [r.budget, r.use, r.heightIn && r.weightLb ? 1 : undefined, r.state].filter(Boolean).length;
}

/** Compact state rules for the legality check (from lib/state-data.ts). */
export interface StateRule {
  abbr: string;
  name: string;
  classSystem: boolean;
  licenseRequired: boolean;
}
