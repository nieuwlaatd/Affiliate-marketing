import posthog from "posthog-js";

/**
 * Custom PostHog events for the three key funnel actions.
 *
 * `capture` is a no-op unless PostHog actually initialized (production only, see
 * app/providers.tsx), so calling these in dev is safe and sends nothing.
 */
function capture(event: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (!posthog.__loaded) return;
  posthog.capture(event, properties);
}

/** The money event: a click on an outbound affiliate link to a vendor. */
export function trackAffiliateClick(p: {
  brand: string;
  model: string;
  slug: string;
  price?: number;
  network?: string;
  /** Which button: "check_price" (primary) or "official_site". */
  cta: string;
  /** Where the click happened: "fitcheck_rank_1", "compare", "saved", "bike_page", ... */
  source?: string;
  /** True when the link carries a live affiliate code; `network` alone is not proof. */
  affiliateTagged?: boolean;
  /** Visit channel (lib/channel.ts) and click id, both also in the network subID via /go/. */
  channel?: string;
  click_id?: string;
}) {
  capture("affiliate_link_clicked", p);
}

/** A click to a dealer locator or store site (no commission, but buying intent). */
export function trackDealerClick(p: { brand?: string; slug?: string; source: string; channel?: string }) {
  capture("dealer_link_clicked", p);
}

/** The user finished the Find My E-Bike quiz and went to their matches. */
export function trackQuizCompleted(p: {
  terrain?: string;
  purpose?: string;
  budget?: number;
  distance?: number;
  frame?: string;
  bike_class?: string;
}) {
  capture("quiz_completed", p);
}

/** A bike was added to the comparison shortlist (purchase intent). */
export function trackBikeAddedToComparison(p: {
  brand: string;
  model: string;
  slug: string;
}) {
  capture("bike_added_to_comparison", p);
}

// ── Fit Check (BestBikeForMe 2.0) ─────────────────────────────
// Per-step events so we can see where visitors drop off. The old quiz only
// sent quiz_completed, which made the funnel unreadable.

export function trackFitCheckStarted(p: { entry: string }) {
  capture("fitcheck_started", p);
}

export function trackFitCheckAnswered(p: { step: string; value: string | number }) {
  capture("fitcheck_answered", p);
}

export function trackFitCheckResults(p: { n_results: number; in_budget: number; budget?: string; use?: string; state?: string }) {
  capture("fitcheck_results_shown", p);
}

export function trackFitCheckRefined(p: { chip: string; value: string | number | boolean }) {
  capture("fitcheck_refined", p);
}

// ── Saved bikes and price alerts ─────────────────────────────

export function trackBikeSaved(p: { slug: string; brand: string; saved: boolean; source: string }) {
  capture("bike_saved", p);
}

/** An owner sent in an Owner Report (first-hand range and experience). */
export function trackOwnerReportSubmitted(p: { ok: boolean; listed: boolean; notify: boolean }) {
  capture("owner_report_submitted", p);
}

/** source: "saved" (the /saved page) or "fitcheck" (Email me this shortlist on the results). */
export function trackPriceAlertsSignup(p: { n_bikes: number; ok: boolean; source?: 'saved' | 'fitcheck' }) {
  capture("price_alerts_signup", p);
}
