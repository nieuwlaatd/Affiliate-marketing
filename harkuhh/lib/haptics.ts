/**
 * haptic(): a small tick on the phone at the moments that matter.
 *
 * - Android (and other browsers with the Vibration API): navigator.vibrate, 10 to 20 ms.
 * - iOS 18+ Safari has no vibrate(), but toggling an <input type="checkbox" switch>
 *   gives the system haptic. We keep one visually hidden switch with a <label> and
 *   click the label inside the user's gesture.
 * - Everywhere else (desktop, older iOS): a no-op.
 *
 * Use it only on meaningful moments (DESIGN.md 8.5): picking a Fit Check answer,
 * Save/unsave, add to compare, a failed submit, arriving at your 3 bikes.
 * Never on keyboard input: pass the click event and a keyboard-triggered click
 * (event.detail === 0) stays silent.
 */

export type HapticKind = 'tap' | 'success' | 'error';

// Android patterns in ms (vibrate, pause, vibrate...). Each pulse stays 10 to 20 ms.
const PATTERN: Record<HapticKind, number | number[]> = {
  tap: 12,
  success: [14, 70, 18],
  error: [20, 60, 20, 60, 20],
};
// iOS: one switch toggle is one tick. Error gets a second tick so it feels different.
const IOS_TICKS: Record<HapticKind, number> = { tap: 1, success: 1, error: 2 };

let iosLabel: HTMLLabelElement | null = null;

function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

function isAppleTouch(): boolean {
  if (typeof navigator === 'undefined' || typeof document === 'undefined') return false;
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac; touch points tell them apart.
  return /iPhone|iPod|iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function iosSwitch(): HTMLLabelElement | null {
  if (iosLabel?.isConnected) return iosLabel;
  if (typeof document === 'undefined' || !document.body) return null;
  const label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);opacity:0;pointer-events:none;left:0;top:0;';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  input.tabIndex = -1;
  label.appendChild(input);
  document.body.appendChild(label);
  iosLabel = label;
  return label;
}

/** True when the click came from Enter/Space (or a script), not a finger or mouse. */
function fromKeyboard(event?: { detail?: number } | null): boolean {
  return !!event && typeof event.detail === 'number' && event.detail === 0;
}

export function haptic(kind: HapticKind = 'tap', event?: { detail?: number } | null): void {
  if (typeof window === 'undefined' || fromKeyboard(event)) return;
  try {
    if (canVibrate()) {
      navigator.vibrate(PATTERN[kind]);
      return;
    }
    if (!isAppleTouch()) return;
    const label = iosSwitch();
    if (!label) return;
    label.click();
    if (IOS_TICKS[kind] > 1) window.setTimeout(() => label.click(), 90);
  } catch {
    // Haptics are a nicety; never let them break a click.
  }
}

/** Whether this device can give haptic feedback at all (for the /brand demo). */
export function hapticsSupport(): 'vibrate' | 'ios-switch' | 'none' {
  if (typeof window === 'undefined') return 'none';
  if (canVibrate()) return 'vibrate';
  if (isAppleTouch()) return 'ios-switch';
  return 'none';
}
