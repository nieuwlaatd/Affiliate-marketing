// Server-only: bouwt voort op lib/price-alerts.ts (service role). Nooit importeren in een client component.
import { ASSIST, TERRAIN, type AssistId, type TerrainId } from '@/lib/owner-reports';
import { bikeRow, escapeHtml, shell, siteLink, usd, type PriceRow } from '@/lib/price-alerts';

/**
 * Owner Notes: de maandelijkse mail (GROEIPLAN-2026-12.md, stap 2.2).
 * Drie owner reports, de grootste prijsdalingen, een tip, een knop naar de Fit Check.
 * Alleen voor wie het aparte vinkje zette (owner_reports.notify_results).
 * Versturen: scripts/owner-notes.ts.
 */

export interface NoteReport {
  publicName: string;
  state: string;
  bikeLabel: string;
  /** Pad naar de fietspagina, alleen als de fiets in de catalogus staat. */
  bikePath?: string;
  rangeMi: number;
  /** Bereik volgens het merk, als de fiets in de catalogus staat. */
  claimedMi?: number;
  riderWeightLb: number;
  terrain: TerrainId;
  assist: AssistId;
  advice: string;
}

export interface NoteIssue {
  /** Bijvoorbeeld "January 2027". */
  month: string;
  intro: string;
  tip: { title: string; text: string };
}

const label = (list: readonly { id: string; label: string }[], id: string) =>
  (list.find((o) => o.id === id)?.label ?? id).toLowerCase();

const h2 = (text: string) => `<h2 style="font-size:18px;margin:28px 0 10px;">${text}</h2>`;
const p = (html: string) => `<p style="font-size:15px;line-height:1.6;margin:0 0 12px;">${html}</p>`;
const textLink = (path: string, content: string, text: string) =>
  `<a href="${siteLink(path, 'owner_notes', content)}" style="color:#1D2125;font-weight:700;">${text}</a>`;

function reportBlock(r: NoteReport): string {
  const bike = r.bikePath ? textLink(r.bikePath, 'report_bike', escapeHtml(r.bikeLabel)) : `<strong>${escapeHtml(r.bikeLabel)}</strong>`;
  const claim = r.claimedMi ? ` The brand says ${Math.round(r.claimedMi)}.` : '';
  return `<div style="padding:12px 0;border-bottom:1px solid #DDE1E4;">
    <div style="font-size:15px;line-height:1.6;">${escapeHtml(r.publicName)} in ${escapeHtml(r.state)} rides the ${bike} and gets <strong>${r.rangeMi} miles</strong> on a full charge.${claim}</div>
    <div style="font-size:13px;line-height:1.6;color:#5B636B;">${r.riderWeightLb} lb with cargo, ${label(TERRAIN, r.terrain)}, ${label(ASSIST, r.assist)}.</div>
    <div style="font-size:15px;line-height:1.6;margin-top:6px;">"${escapeHtml(r.advice)}"</div>
  </div>`;
}

/**
 * `reward`: de vergoeding uit lib/owner-reports.ts (null = geen). Staat er een
 * vergoeding, dan zegt de mail dat die niet van de mening afhing (FTC, 2024).
 */
export function ownerNotesEmail(
  issue: NoteIssue,
  reports: NoteReport[],
  drops: { bike: PriceRow; from: number }[],
  unsubscribeUrl: string,
  reward: string | null,
): { subject: string; html: string } {
  const ownerPart = reports.length
    ? `${h2('What owners report')}
       ${reports.map(reportBlock).join('')}
       <p style="font-size:13px;line-height:1.6;color:#5B636B;margin:10px 0 0;">Every report comes from an owner who showed us proof of purchase. We do not test bikes ourselves.${
         reward ? ` Owners get a ${escapeHtml(reward)} for an approved report, whether it is positive or negative.` : ''
       }</p>`
    : `${h2('Do you own an e-bike?')}
       ${p(`Tell the next buyer how far it really goes. It takes about 3 minutes. ${textLink('/owner-report', 'report_ask', 'Share your owner report')}.`)}`;

  const dropPart = drops.length
    ? `${h2(drops.length === 1 ? 'Biggest price drop this month' : 'Biggest price drops this month')}
       <table style="width:100%;border-collapse:collapse;">${drops
         .map((d) => bikeRow(d.bike, `<strong style="color:#0B6E4F;">Now ${usd(d.bike.price)}</strong>, down ${usd(d.from - d.bike.price)} from ${usd(d.from)}.`, 'owner_notes'))
         .join('')}</table>
       <p style="font-size:13px;line-height:1.6;color:#5B636B;margin:10px 0 0;">Prices change often. The price on the brand's site is the one that counts.</p>`
    : '';

  return {
    subject: `Owner Notes, ${issue.month}`,
    html: shell(
      `<h1 style="font-size:24px;margin:0 0 8px;">Owner Notes, ${escapeHtml(issue.month)}</h1>
       ${p(escapeHtml(issue.intro))}
       ${ownerPart}
       ${dropPart}
       ${h2(`One tip: ${escapeHtml(issue.tip.title)}`)}
       ${p(escapeHtml(issue.tip.text))}
       <p style="margin:24px 0 0;"><a href="${siteLink('/fit-check', 'owner_notes', 'cta')}" style="display:inline-block;background:#FFC20E;color:#1D2125;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px;border:2px solid #1D2125;">Do the Fit Check</a></p>`,
      unsubscribeUrl,
      'owner_notes',
      {
        reason: 'You get this because you asked for Owner Notes when you sent us your owner report on bestbikeforme.com.',
        unsubscribe: 'Unsubscribe',
      },
    ),
  };
}
