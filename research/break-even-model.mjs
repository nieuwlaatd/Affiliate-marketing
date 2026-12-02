// Rekent de getallen in research/break-even-kpi.md na.
// Draaien vanuit de repo-root:  node research/break-even-model.mjs
// Geen dependencies. Alle aannames staan in SCEN en CONST; pas ze daar aan
// (bijvoorbeeld met de commissiecijfers uit research/affiliate-funnel-audit.md)
// en draai opnieuw.

import { readFileSync } from "node:fs";

// ── 1. Catalogus: prijsverdeling ───────────────────────────────
const catalog = JSON.parse(readFileSync(new URL("../harkuhh/data/catalog-snapshot.json", import.meta.url)));
const NETWORKS = /goaffpro|awin|impact|avantlink|rakuten/i;
function stats(list) {
  const p = list.map((b) => b.price).filter((x) => x > 0).sort((a, b) => a - b);
  const q = (f) => p[Math.floor(f * (p.length - 1))];
  const mean = p.reduce((s, x) => s + x, 0) / p.length;
  const harmonic = p.length / p.reduce((s, x) => s + 1 / x, 0); // 1/prijs-gewogen: goedkopere fietsen verkopen vaker
  return { n: p.length, p25: q(0.25), median: q(0.5), p75: q(0.75), p90: q(0.9), mean, harmonic };
}
const all = stats(catalog);
const aff = stats(catalog.filter((b) => NETWORKS.test(b.affiliate_network || "")));
const shareWithNetwork = catalog.filter((b) => NETWORKS.test(b.affiliate_network || "")).length / catalog.length;

// ── 2. Constanten ──────────────────────────────────────────────
const CONST = {
  months: 4, // dec 2026 t/m mrt 2027
  revenueMonths: 3, // opbrengst realistisch pas jan t/m mrt (distributie start in januari)
  weeks: 121 / 7, // 2026-12-01 t/m 2027-03-31
  hoursPerWeek: 5,
  eurUsd: 1.1, // aanname, check ECB-koers
  hourlyEur: 25,
};
CONST.hours = CONST.weeks * CONST.hoursPerWeek;
CONST.timeUsd = CONST.hours * CONST.hourlyEur * CONST.eurUsd;

// ── 3. Scenario's (pess = alles tegen, opt = alles mee) ───────
const SCEN = {
  pess: {
    label: "Pessimistisch",
    fixed: 20 + 25 + 9 + 1, // Vercel Pro + Supabase Pro + Brevo Starter + domein/12
    reports: 50, perReport: 20 * 1.03, // plafond, 3% creditcardfee funding
    aov: 1300, commission: 0.03, returns: 0.2,
    start: 0.15, complete: 0.6, resultClick: 0.1, otherClick: 0.02,
    commissionable: 0.5, clickToSale: 0.005,
    optin: 0.01, mailsPerMonth: 1.5, mailCtr: 0.015, mailClickToSale: 0.005,
  },
  mid: {
    label: "Midden",
    fixed: 20 + 0 + 0 + 1,
    reports: 50, perReport: 20 * 1.03,
    aov: 1700, commission: 0.045, returns: 0.12,
    start: 0.25, complete: 0.7, resultClick: 0.2, otherClick: 0.04,
    commissionable: 0.7, clickToSale: 0.01,
    optin: 0.02, mailsPerMonth: 1.5, mailCtr: 0.026, mailClickToSale: 0.01,
  },
  opt: {
    label: "Optimistisch",
    fixed: 20 + 0 + 0 + 1,
    reports: 40, perReport: 20 * 1.03,
    aov: 2400, commission: 0.07, returns: 0.08,
    start: 0.4, complete: 0.85, resultClick: 0.3, otherClick: 0.06,
    commissionable: 0.85, clickToSale: 0.02,
    optin: 0.03, mailsPerMonth: 2, mailCtr: 0.04, mailClickToSale: 0.02,
  },
};

function derive(s) {
  const net = s.aov * s.commission * (1 - s.returns); // netto commissie per verkoop
  const fitClick = s.start * s.complete * s.resultClick; // kliks via Fit Check per bezoeker
  const clickRate = fitClick + (1 - s.start) * s.otherClick; // alle affiliatekliks per bezoeker
  const epc = s.commissionable * s.clickToSale * net; // opbrengst per affiliateklik (alle kliks)
  const rpm = clickRate * epc * 1000; // opbrengst per 1.000 bezoekers
  const salesPerVisitor = clickRate * s.commissionable * s.clickToSale;
  const mailPer1000 = 1000 * s.mailsPerMonth * s.mailCtr * s.commissionable * s.mailClickToSale * net; // per maand
  const costA = s.fixed;
  const costB = s.fixed * CONST.months + s.reports * s.perReport;
  const costC = costB + CONST.timeUsd;
  const be = (cost, months) => {
    const sales = cost / net;
    const clicks = sales / (s.commissionable * s.clickToSale);
    const visitors = clicks / clickRate;
    return { cost, sales, clicks, visitors, perMonth: { sales: sales / months, clicks: clicks / months, visitors: visitors / months } };
  };
  return {
    ...s, net, fitClick, clickRate, epc, rpm, salesPerVisitor, mailPer1000,
    A: be(costA, 1), B: be(costB, CONST.revenueMonths), C: be(costC, CONST.revenueMonths),
    subsForFixed: (s.fixed / mailPer1000) * 1000,
  };
}
const R = Object.fromEntries(Object.entries(SCEN).map(([k, s]) => [k, derive(s)]));

// ── Output ─────────────────────────────────────────────────────
const $ = (x, d = 0) => "$" + x.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const n = (x, d = 0) => x.toLocaleString("nl-NL", { maximumFractionDigits: d, minimumFractionDigits: d });
const pct = (x, d = 1) => n(x * 100, d) + "%";
const row = (...c) => console.log("| " + c.join(" | ") + " |");

console.log("## Catalogus");
for (const [k, v] of [["alle fietsen", all], ["met affiliatenetwerk", aff]])
  console.log(k, v.n, "p25", v.p25, "mediaan", v.median, "p75", v.p75, "p90", v.p90, "gem", Math.round(v.mean), "1/prijs-gewogen", Math.round(v.harmonic));
console.log("aandeel catalogus met netwerk", pct(shareWithNetwork));
console.log("uren", n(CONST.hours, 1), "tijdwaarde", $(CONST.timeUsd));

console.log("\n## Per scenario");
row("", ...Object.values(R).map((r) => r.label));
row("netto per verkoop", ...Object.values(R).map((r) => $(r.net, 2)));
row("klik per bezoeker", ...Object.values(R).map((r) => pct(r.clickRate, 2)));
row("waarvan via Fit Check", ...Object.values(R).map((r) => pct(r.fitClick, 2)));
row("EPC", ...Object.values(R).map((r) => $(r.epc, 3)));
row("RPM (per 1.000 bez.)", ...Object.values(R).map((r) => $(r.rpm, 2)));
row("bezoekers per verkoop", ...Object.values(R).map((r) => n(1 / r.salesPerVisitor)));
row("mail per 1.000 abonnees/mnd", ...Object.values(R).map((r) => $(r.mailPer1000, 2)));
row("abonnees voor vaste kosten", ...Object.values(R).map((r) => n(r.subsForFixed)));
row("verkopen per 1.000 abonnees/mnd", ...Object.values(R).map((r) => n(r.mailPer1000 / r.net, 2)));
row("300 abonnees: commissie/mnd", ...Object.values(R).map((r) => $(r.mailPer1000 * 0.3, 2)));
row("abonnees voor (b) in 3 mnd", ...Object.values(R).map((r) => n((r.B.cost / CONST.revenueMonths / r.mailPer1000) * 1000)));
row("bezoekers totaal voor 300 opt-ins", ...Object.values(R).map((r) => n(300 / r.optin)));
row("bez./mnd voor (b) terug in 12 mnd", ...Object.values(R).map((r) => n(((r.B.cost + 8 * r.fixed) / 12 / r.rpm) * 1000)));
for (const key of ["A", "B", "C"]) {
  console.log(`\n### Break-even ${key}`);
  row("", ...Object.values(R).map((r) => r.label));
  row("kosten", ...Object.values(R).map((r) => $(r[key].cost)));
  row("verkopen totaal", ...Object.values(R).map((r) => n(r[key].sales, 1)));
  row("kliks totaal", ...Object.values(R).map((r) => n(r[key].clicks)));
  row("bezoekers totaal", ...Object.values(R).map((r) => n(r[key].visitors)));
  row("verkopen/mnd", ...Object.values(R).map((r) => n(r[key].perMonth.sales, 1)));
  row("kliks/mnd", ...Object.values(R).map((r) => n(r[key].perMonth.clicks)));
  row("bezoekers/mnd", ...Object.values(R).map((r) => n(r[key].perMonth.visitors)));
}

// Gevoeligheid rond Midden bij 5.000 bezoekers per maand
console.log("\n## Gevoeligheid (Midden, 5.000 bezoekers/mnd)");
const V = 5000;
const base = derive(SCEN.mid);
const baseRev = V * base.clickRate * base.epc;
const tweaks = [
  ["Basis", {}, 1],
  ["+50% verkeer", {}, 1.5],
  ["klik→verkoop +1 procentpunt (1% → 2%)", { clickToSale: 0.02 }, 1],
  ["klik→verkoop +1% relatief (1% → 1,01%)", { clickToSale: 0.0101 }, 1],
  ["Fit Check-start +10 pp (25% → 35%)", { start: 0.35 }, 1],
  ["uitslag→klik +10 pp (20% → 30%)", { resultClick: 0.3 }, 1],
  ["aandeel kliks met commissie 70% → 90%", { commissionable: 0.9 }, 1],
  ["commissie 4,5% → 6%", { commission: 0.06 }, 1],
  ["orderwaarde +$500", { aov: 2200 }, 1],
];
row("Wijziging", "Omzet/mnd", "Verschil", "Bezoekers/mnd voor (b)");
for (const [label, t, trafficMult] of tweaks) {
  const d = derive({ ...SCEN.mid, ...t });
  const rev = V * trafficMult * d.clickRate * d.epc;
  row(label, $(rev), (rev >= baseRev ? "+" : "") + pct(rev / baseRev - 1, 0), n(d.B.perMonth.visitors / trafficMult));
}

// KPI-doelen jan/feb/mrt: (b) Midden, oplopend 15/30/55%
console.log("\n## Maanddoelen (Midden, break-even b, verdeling 15/30/55)");
const split = { jan: 0.15, feb: 0.3, mrt: 0.55 };
row("Maand", "Verkopen", "Commissie", "Comm. kliks", "Affiliatekliks", "Uitslagen", "Fit Check-starts", "Bezoekers");
for (const [m, f] of Object.entries(split)) {
  const sales = base.B.sales * f;
  const commClicks = sales / base.clickToSale;
  const clicks = commClicks / base.commissionable;
  const visitors = clicks / base.clickRate;
  row(m, n(sales, 1), $(sales * base.net), n(commClicks), n(clicks), n(visitors * base.start * base.complete), n(visitors * base.start), n(visitors));
}
