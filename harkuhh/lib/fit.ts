/**
 * Fit Check matching: which bikes fit this rider, and what we can (and cannot)
 * vouch for. Every check is either derived from catalog data we can show, or
 * honestly marked "unknown". Nothing here may invent a fact.
 *
 * Ranking rules (also published on /how-we-check):
 *  1. Hard filters: still sold, inside the budget, rated for the rider + 10%,
 *     frame/throttle preferences when set.
 *  2. Score: fit to the use, range against the ride, then the checks.
 *  3. Commission never counts.
 */
import type { EBike } from './types';
import { budgetOf, type RideProfile, type StateRule } from './ride';

export type CheckStatus = 'ok' | 'warn' | 'unknown';
export type CheckKey = 'payload' | 'height' | 'battery' | 'warranty' | 'legal' | 'weight';

export interface Check {
  key: CheckKey;
  label: string;
  status: CheckStatus;
  value: string;
  source?: string;
}

export interface Match {
  bike: EBike;
  score: number;
  checks: Check[];
  why: string;
}

export interface MatchResult {
  matches: Match[];
  inBudget: number;
  passed: number;
  cheapestNote?: string;
}

const SAFETY_MARGIN = 1.1;

function payloadCheck(bike: EBike, ride: RideProfile): Check {
  const label = 'Payload';
  if (!bike.maxWeight) return { key: 'payload', label, status: 'unknown', value: 'not published by the brand' };
  if (!ride.weightLb) return { key: 'payload', label, status: 'ok', value: `rated for ${bike.maxWeight} lb`, source: bike.payloadSource ?? "From the brand's published specs" };
  const margin = bike.maxWeight - ride.weightLb;
  if (bike.maxWeight >= ride.weightLb * SAFETY_MARGIN) {
    return { key: 'payload', label, status: 'ok', value: `${bike.maxWeight} lb rated, ${margin} lb to spare`, source: bike.payloadSource ?? "From the brand's published specs" };
  }
  if (margin >= 0) return { key: 'payload', label, status: 'warn', value: `${bike.maxWeight} lb rated, only ${margin} lb to spare`, source: bike.payloadSource ?? "From the brand's published specs" };
  return { key: 'payload', label, status: 'warn', value: `${bike.maxWeight} lb rated, below what you need`, source: bike.payloadSource ?? "From the brand's published specs" };
}

function heightCheck(bike: EBike, ride: RideProfile): Check {
  const label = 'Fits your height';
  if (!bike.minRiderHeight || !bike.maxRiderHeight) return { key: 'height', label, status: 'unknown', value: 'rider height range not published' };
  const lo = `${Math.floor(bike.minRiderHeight / 12)}'${bike.minRiderHeight % 12}"`;
  const hi = `${Math.floor(bike.maxRiderHeight / 12)}'${bike.maxRiderHeight % 12}"`;
  if (!ride.heightIn) return { key: 'height', label, status: 'ok', value: `${lo} to ${hi}`, source: "From the brand's sizing chart" };
  const fits = ride.heightIn >= bike.minRiderHeight && ride.heightIn <= bike.maxRiderHeight;
  return { key: 'height', label, status: fits ? 'ok' : 'warn', value: fits ? `made for ${lo} to ${hi}` : `made for ${lo} to ${hi}, outside your height`, source: "From the brand's sizing chart" };
}

function batteryCheck(bike: EBike): Check {
  const label = 'Battery';
  switch (bike.batteryCert) {
    case 'ul2849':
      return { key: 'battery', label, status: 'ok', value: 'UL 2849 certified system', source: bike.batteryCertSource };
    case 'ul2271':
      return { key: 'battery', label, status: 'ok', value: 'UL 2271 certified battery', source: bike.batteryCertSource };
    case 'claimed':
      return { key: 'battery', label, status: 'warn', value: 'brand claims certification, no proof found', source: bike.batteryCertSource };
    case 'none-found':
      return { key: 'battery', label, status: 'warn', value: 'no safety certification found', source: bike.batteryCertSource };
    default:
      return { key: 'battery', label, status: 'unknown', value: 'certification not verified yet' };
  }
}

function warrantyCheck(bike: EBike): Check {
  const label = 'Warranty';
  if (!bike.warrantyYears) return { key: 'warranty', label, status: 'unknown', value: 'not published' };
  if (bike.warrantyYears >= 2) return { key: 'warranty', label, status: 'ok', value: `${bike.warrantyYears} years`, source: "From the brand's published warranty" };
  return { key: 'warranty', label, status: 'warn', value: '1 year', source: "From the brand's published warranty" };
}

const CLASS_LABEL: Record<string, string> = { 'class-1': 'Class 1', 'class-2': 'Class 2', 'class-3': 'Class 3' };

function legalCheck(bike: EBike, ride: RideProfile, state?: StateRule): Check {
  const label = state ? `Legal in ${state.abbr}` : 'Legal where you ride';
  if (!bike.bikeClass) return { key: 'legal', label, status: 'unknown', value: 'class not published' };
  const cls = CLASS_LABEL[bike.bikeClass];
  if (bike.maxSpeedMph && bike.maxSpeedMph > 28) return { key: 'legal', label, status: 'warn', value: `top speed ${bike.maxSpeedMph} mph: may count as a moped` };
  if (bike.bikeClass === 'class-3' && bike.hasThrottle) return { key: 'legal', label, status: 'warn', value: 'sold as Class 3 with a throttle: not allowed in many states' };
  if (ride.rider === 'teen' && bike.bikeClass === 'class-3') return { key: 'legal', label, status: 'warn', value: 'Class 3: usually 16+ only' };
  if (!state) return { key: 'legal', label, status: 'unknown', value: `${cls}. Add your state to check` };
  if (state.licenseRequired) return { key: 'legal', label, status: 'warn', value: `${cls}, but ${state.name} requires a license or registration` };
  if (!state.classSystem) return { key: 'legal', label, status: 'warn', value: `${cls}. ${state.name} has no class system: check local rules` };
  return { key: 'legal', label, status: 'ok', value: `${cls}${bike.hasThrottle ? ', throttle OK' : ''}`, source: `${state.name} e-bike law` };
}

function weightCheck(bike: EBike, ride: RideProfile): Check {
  const label = 'Bike weight';
  if (!bike.weight) return { key: 'weight', label, status: 'unknown', value: 'not published' };
  if (ride.stairs) {
    return bike.weight <= 55
      ? { key: 'weight', label, status: 'ok', value: `${bike.weight} lb, manageable on stairs` }
      : { key: 'weight', label, status: 'warn', value: `${bike.weight} lb, hard to carry up stairs` };
  }
  return bike.weight > 70
    ? { key: 'weight', label, status: 'warn', value: `${bike.weight} lb, heavy to lift` }
    : { key: 'weight', label, status: 'ok', value: `${bike.weight} lb` };
}

export function computeChecks(bike: EBike, ride: RideProfile, state?: StateRule): Check[] {
  return [payloadCheck(bike, ride), heightCheck(bike, ride), batteryCheck(bike), warrantyCheck(bike), legalCheck(bike, ride, state), weightCheck(bike, ride)];
}

function purposeScore(bike: EBike, ride: RideProfile): number {
  const s = bike.suitableFor ?? [];
  const has = (u: string) => s.includes(u as never);
  switch (ride.use) {
    case 'fun': return (has('recreation') ? 1.5 : 0) + (has('sport') ? 0.5 : 0);
    case 'town': return (has('commuting') ? 1 : 0) + (has('recreation') ? 0.5 : 0) + (bike.weight && bike.weight <= 60 ? 0.5 : 0);
    case 'commute': return has('commuting') ? 2 : 0;
    case 'hills': return (bike.torque >= 70 ? 2 : bike.torque >= 50 ? 1 : 0) + (bike.motorType === 'mid-drive' ? 1 : 0);
    case 'hauling': return has('cargo') ? 3 : 0;
    case 'trails': return (has('off-road') ? 2.5 : 0) + (bike.hasSuspension && bike.hasSuspension !== 'none' ? 0.5 : 0);
    case 'hunting': return (has('off-road') ? 2 : 0) + (bike.hasThrottle ? 0.5 : 0) + (bike.torque >= 70 ? 0.5 : 0);
    default: return 0;
  }
}

function rangeScore(bike: EBike, ride: RideProfile): number {
  if (!ride.distance || !bike.rangePractical) return 0;
  if (bike.rangePractical < ride.distance) return -2.5;
  if (bike.rangePractical >= ride.distance * 1.5) return 1;
  return 0.3;
}

const CHECK_WEIGHT: Record<CheckStatus, number> = { ok: 0.6, warn: -1.2, unknown: 0 };

/** Fit score for one bike: catalog score + fit to the use + range + checks. Shared by the Fit Check and Browse. */
export function scoreBike(bike: EBike, ride: RideProfile, state?: StateRule): { score: number; checks: Check[] } {
  const checks = computeChecks(bike, ride, state);
  const checkScore = checks.reduce((sum, c) => sum + CHECK_WEIGHT[c.status], 0);
  const throttlePenalty = ride.throttle === 'no' && bike.hasThrottle ? -0.5 : 0;
  const score = (bike.scoreOverall || 5) + purposeScore(bike, ride) + rangeScore(bike, ride) + checkScore + throttlePenalty;
  return { score, checks };
}

function whyLine(bike: EBike, ride: RideProfile, checks: Check[], state?: StateRule): string {
  const parts: string[] = [];
  const payload = checks.find((c) => c.key === 'payload');
  if (payload?.status === 'ok' && ride.weightLb && bike.maxWeight) parts.push(`carries you and your gear with ${bike.maxWeight - ride.weightLb} lb to spare`);
  if (ride.distance && bike.rangePractical) {
    const x = bike.rangePractical / ride.distance;
    parts.push(x >= 2 ? `the real range covers your ${ride.distance} mile ride twice` : x >= 1 ? `the real range covers your ${ride.distance} mile ride` : `the real range is shorter than your ${ride.distance} mile ride`);
  } else if (bike.rangePractical) {
    parts.push(`about ${bike.rangePractical} miles of real-world range`);
  }
  const legal = checks.find((c) => c.key === 'legal');
  if (legal?.status === 'ok' && state && bike.bikeClass) parts.push(`${CLASS_LABEL[bike.bikeClass]} is legal for adults in ${state.name}`);
  if (ride.use === 'hills' && bike.torque) parts.push(`${bike.torque} Nm of torque for the climbs`);
  if (ride.use === 'hauling' && bike.suitableFor?.includes('cargo')) parts.push('built to carry cargo');
  if (parts.length === 0) return 'one of the better fits for your answers in this budget.';
  const last = parts.pop();
  return (parts.length ? parts.join(', ') + ' and ' : '') + last + '.';
}

export function matchBikes(bikes: EBike[], ride: RideProfile, states: StateRule[], take = 3): MatchResult {
  const band = budgetOf(ride.budget);
  const state = ride.state ? states.find((s) => s.abbr === ride.state) : undefined;
  const live = bikes.filter((b) => b.available !== false && b.price > 0);
  const inBudget = live.filter((b) => !band || (b.price >= band.min && b.price <= band.max));

  const rejected: { bike: EBike; reason: string }[] = [];
  const passed = inBudget.filter((b) => {
    if (ride.weightLb) {
      if (!b.maxWeight) { rejected.push({ bike: b, reason: 'the brand does not publish how much weight it can carry' }); return false; }
      if (b.maxWeight < ride.weightLb * SAFETY_MARGIN) { rejected.push({ bike: b, reason: `it is rated for ${b.maxWeight} lb, below the ${Math.round(ride.weightLb * SAFETY_MARGIN)} lb you need with a safety margin` }); return false; }
    }
    if (ride.frame === 'step-through' && b.frameType !== 'step-through') return false;
    if (ride.frame === 'step-over' && b.frameType === 'step-through') return false;
    if (ride.throttle === 'yes' && !b.hasThrottle) return false;
    return true;
  });

  const scored: Match[] = passed.map((bike) => {
    const { score, checks } = scoreBike(bike, ride, state);
    return { bike, score, checks, why: whyLine(bike, ride, checks, state) };
  });
  scored.sort((a, b) => b.score - a.score);

  // A bike whose battery has been verified beats an unverified one for the top spot.
  const verified = scored.findIndex((m) => m.checks.find((c) => c.key === 'battery')?.status === 'ok');
  if (verified > 0 && scored[0].checks.find((c) => c.key === 'battery')?.status !== 'ok') {
    const [v] = scored.splice(verified, 1);
    scored.unshift(v);
  }

  const matches = scored.slice(0, take);
  let cheapestNote: string | undefined;
  const cheapest = [...inBudget].sort((a, b) => a.price - b.price)[0];
  if (cheapest && !matches.some((m) => m.bike.slug === cheapest.slug)) {
    const rej = rejected.find((r) => r.bike.slug === cheapest.slug);
    const name = `${cheapest.brand} ${cheapest.model} ($${cheapest.price.toLocaleString('en-US')})`;
    cheapestNote = rej
      ? `${name} is the cheapest bike in your budget. It is not in your top 3 because ${rej.reason}.`
      : `${name} is the cheapest bike in your budget. It is not in your top 3 because other bikes fit your answers and passed more checks.`;
  }

  return { matches, inBudget: inBudget.length, passed: passed.length, cheapestNote };
}
