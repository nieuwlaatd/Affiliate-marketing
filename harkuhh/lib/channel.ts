/**
 * Where did this visit come from? Captured once on landing (utm_source, ref or
 * the referrer) and kept for the session, so a click three pages later still
 * knows it came from an email or a video. Sent to /go/ as `ch` and ends up in
 * the network subID (GROEIPLAN-2026-12.md, Spoor 0).
 *
 * UTM convention for our own links:
 *   mail   utm_source=email&utm_medium=email&utm_campaign=<price_alert|shortlist|price_drop|owner_notes>
 *   video  utm_source=youtube|tiktok|instagram&utm_medium=video&utm_content=<video-id>
 *   creator ref=<creator-handle>
 */

const KEY = 'bbfm_channel';

const REFERRERS: [RegExp, string][] = [
  [/(^|\.)(google|bing|duckduckgo|yahoo|ecosia|brave|startpage)\./, 'organic'],
  [/(^|\.)reddit\.com$/, 'reddit'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
  [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)(instagram\.com|facebook\.com|fb\.com|l\.facebook\.com)$/, 'meta'],
  [/(^|\.)(chatgpt\.com|perplexity\.ai|claude\.ai|gemini\.google\.com)$/, 'ai'],
];

function slugify(v: string): string {
  return v.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
}

function detect(): string {
  const params = new URLSearchParams(window.location.search);
  const utm = params.get('utm_source');
  if (utm) return slugify(utm) || 'campaign';
  const ref = params.get('ref');
  if (ref) return slugify(`ref-${ref}`);
  if (!document.referrer) return 'direct';
  try {
    const host = new URL(document.referrer).hostname;
    if (host === window.location.hostname) return 'direct';
    for (const [re, ch] of REFERRERS) if (re.test(host)) return ch;
    return 'referral';
  } catch {
    return 'direct';
  }
}

/**
 * Call once per page load (app/providers.tsx). An explicit utm_source or ref
 * always wins (a mail click after a direct visit counts as email); otherwise
 * the first landing in the session is kept.
 */
export function rememberChannel(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const explicit = params.has('utm_source') || params.has('ref');
    if (explicit || !sessionStorage.getItem(KEY)) sessionStorage.setItem(KEY, detect());
  } catch {
    // Storage blocked: currentChannel() falls back to detect().
  }
}

export function currentChannel(): string {
  if (typeof window === 'undefined') return 'unknown';
  try {
    return sessionStorage.getItem(KEY) || detect();
  } catch {
    return detect();
  }
}

/** Short random click id, shared by the PostHog event and the network subID. */
export function newClickId(): string {
  return Math.random().toString(36).slice(2, 10);
}
