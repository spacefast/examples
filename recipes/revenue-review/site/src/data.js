import { pct } from "./format.js";

// FY2025 Revenue Review — Lumen Analytics
// All figures are illustrative but internally reconciled: the ARR bridge sums,
// the MRR movement months sum to the net ARR change, and the tier/segment splits
// each total to ending ARR. See the assertions at the bottom of this file.

export const company = {
  name: "Lumen Analytics",
  product: "product analytics for B2B software teams",
  fiscalYear: "FY2025",
  period: "January 1 to December 31, 2025",
  preparedBy: "Priya Nadkarni",
  preparedByTitle: "VP of Finance",
  reviewedAt: "January 14, 2026",
  confidentiality: "Board materials, confidential",
};

// ── Executive summary KPIs ────────────────────────────────────────────────
export const kpis = [
  {
    label: "Ending ARR",
    value: 14_200_000,
    format: "currencyM",
    deltaLabel: "+29% YoY",
    note: "Up from $11.0M at the start of the year",
  },
  {
    label: "Net revenue retention",
    value: 1.12,
    format: "pct",
    deltaLabel: "+3 pts YoY",
    note: "Expansion exceeded contraction and churn",
  },
  {
    label: "Account churn",
    value: 49 / 772,
    format: "pct1",
    deltaLabel: "−1.1 pts YoY",
    note: "49 of 772 accounts did not renew",
  },
  {
    label: "Blended ACV",
    value: 18_400,
    format: "currency0",
    deltaLabel: "+8% YoY",
    note: "Mix shift toward Growth and Enterprise",
  },
  {
    label: "CAC payback",
    value: 14,
    format: "months",
    deltaLabel: "−2 mo YoY",
    note: "Sales efficiency improving",
  },
];

// ── ARR bridge by quarter ─────────────────────────────────────────────────
// Starting + New + Expansion − Contraction − Churned = Ending. Each quarter
// starts where the last one ended, and the four quarters sum to the year.
export const startingArr = 11_000_000;
export const quarters = [
  { id: "q1", label: "Q1 2025", ends: "Mar 31", new: 360_000, expansion: 504_000, contraction: -144_000, churned: -108_000 },
  { id: "q2", label: "Q2 2025", ends: "Jun 30", new: 470_000, expansion: 588_000, contraction: -156_000, churned: -120_000 },
  { id: "q3", label: "Q3 2025", ends: "Sep 30", new: 530_000, expansion: 624_000, contraction: -144_000, churned: -120_000 },
  { id: "q4", label: "Q4 2025", ends: "Dec 31", new: 520_000, expansion: 684_000, contraction: -156_000, churned: -132_000 },
];

const newArr = sum(quarters.map((q) => q.new));
export const endingArr = startingArr + sum(quarters.map((q) => q.new + q.expansion + q.contraction + q.churned));

// ── MRR movement by month (dollars of MRR added/lost) ─────────────────────
// Rounded to $1K. Net of all 12 months is +$266K, the year's ARR change / 12.
export const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const mrrMovement = {
  // values in dollars of MRR
  new: [10, 11, 9, 13, 14, 12, 15, 16, 13, 14, 16, 13].map((v) => v * 1000),
  expansion: [14, 15, 13, 16, 18, 15, 17, 19, 16, 18, 21, 18].map((v) => v * 1000),
  contraction: [4, 5, 3, 4, 5, 4, 4, 5, 3, 4, 5, 4].map((v) => -v * 1000),
  churned: [3, 4, 2, 3, 4, 3, 3, 4, 3, 3, 4, 4].map((v) => -v * 1000),
};

// ── Cohort net-revenue-retention heatmap ──────────────────────────────────
// Rows = signup cohort, columns = months since signup. Values are % of cohort's
// month-0 ARR retained (expansion can push a strong cohort above 100%).
export const cohorts = [
  { label: "2025-01", values: [100, 98, 97, 99, 101, 103, 104, 106, 105, 107, 109, 111] },
  { label: "2025-02", values: [100, 99, 97, 98, 100, 102, 101, 103, 104, 106, 108] },
  { label: "2025-03", values: [100, 97, 95, 96, 98, 99, 101, 102, 103, 105] },
  { label: "2025-04", values: [100, 98, 96, 97, 99, 100, 102, 103, 104] },
  { label: "2025-05", values: [100, 96, 93, 92, 94, 95, 96, 97] },
  { label: "2025-06", values: [100, 99, 98, 99, 101, 102, 103] },
  { label: "2025-07", values: [100, 98, 97, 98, 100, 101] },
  { label: "2025-08", values: [100, 97, 96, 97, 99] },
  { label: "2025-09", values: [100, 99, 98, 100] },
  { label: "2025-10", values: [100, 98, 97] },
  { label: "2025-11", values: [100, 99] },
  { label: "2025-12", values: [100] },
];

// ── Revenue by plan tier ──────────────────────────────────────────────────
export const tiers = [
  { label: "Starter", arr: 1_700_000, customers: 410 },
  { label: "Growth", arr: 6_100_000, customers: 280 },
  { label: "Enterprise", arr: 6_400_000, customers: 82 },
];

// ── Revenue by customer segment ───────────────────────────────────────────
export const segments = [
  { label: "SMB", arr: 2_600_000, customers: 520 },
  { label: "Mid-Market", arr: 5_400_000, customers: 198 },
  { label: "Enterprise", arr: 6_200_000, customers: 54 },
];

// ── Churn analysis ────────────────────────────────────────────────────────
export const churnReasons = [
  { reason: "Switched to in-house / competitor", share: 0.31 },
  { reason: "Budget cuts / cost", share: 0.24 },
  { reason: "Low usage / weak adoption", share: 0.19 },
  { reason: "Missing features", share: 0.14 },
  { reason: "Shut down / acquired", share: 0.08 },
  { reason: "Other", share: 0.04 },
];

export const atRisk = [
  { account: "Calder Clinics", segment: "Enterprise", arr: 204_000, health: 47, renews: "2026-02-28", reason: "Stalled rollout, low adoption" },
  { account: "Tarnside Media", segment: "Enterprise", arr: 156_000, health: 44, renews: "2026-03-01", reason: "Evaluating an in-house build" },
  { account: "Pinfold Logistics", segment: "Mid-Market", arr: 84_000, health: 38, renews: "2026-02-14", reason: "Champion left; usage down 40% QoQ" },
  { account: "Hammond Retail Group", segment: "Mid-Market", arr: 73_000, health: 49, renews: "2026-03-20", reason: "Executive sponsor reorg" },
  { account: "Cobalt Freight", segment: "Mid-Market", arr: 61_000, health: 51, renews: "2026-04-09", reason: "Pricing pushback at renewal" },
  { account: "Pelican Audio", segment: "SMB", arr: 12_000, health: 29, renews: "2026-01-22", reason: "Seat reduction, budget freeze" },
  { account: "Oddlane Studio", segment: "SMB", arr: 9_000, health: 33, renews: "2026-01-15", reason: "No logins in 60 days" },
];

// ── FY2026 forecast scenarios (quarterly ending ARR, $) ───────────────────
export const forecastQuarters = ["Q4 2025", "Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026"];
export const scenarios = {
  base: forecast({
    label: "Base",
    blurb: "NRR holds at 112%, new ARR grows 18% YoY, CAC payback steady at 14 months.",
    nrr: 1.12, newGrowth: 0.18, cacPayback: 14,
  }),
  bull: forecast({
    label: "Bull",
    blurb: "Two enterprise expansions land, NRR climbs to 118%, and the new outbound motion ramps.",
    nrr: 1.18, newGrowth: 0.35, cacPayback: 12,
  }),
  bear: forecast({
    label: "Bear",
    blurb: "One large account churns, NRR slips to 104%, and new bookings stay flat into H2.",
    nrr: 1.04, newGrowth: 0, cacPayback: 17,
  }),
};

// FY2025's ARR after a year of retention, plus FY2025's new ARR after a year of growth.
// The quarters between grow at one steady rate.
function forecast({ label, blurb, nrr, newGrowth, cacPayback }) {
  const ending = endingArr * nrr + newArr * (1 + newGrowth);
  return {
    label,
    blurb,
    endingArr: ending,
    growth: ending / endingArr - 1,
    arr: forecastQuarters.map((_, i) => endingArr * (ending / endingArr) ** (i / 4)),
    assumptions: [
      ["Net revenue retention", pct(nrr)],
      ["New ARR growth", newGrowth ? `+${pct(newGrowth)} YoY` : "Flat YoY"],
      ["CAC payback", `${cacPayback} months`],
    ],
  };
}

// ── Self-check: fail loudly in dev if the numbers stop reconciling ────────
if (import.meta.env?.DEV) {
  const parts = ["new", "expansion", "contraction", "churned"];
  console.assert(endingArr === 14_200_000, "ARR bridge must end at $14.2M, got", endingArr);

  for (const part of parts) {
    quarters.forEach((q, i) => {
      const mrr = sum(mrrMovement[part].slice(i * 3, i * 3 + 3));
      console.assert(Math.abs(mrr * 12 - q[part]) <= 6_000, part, q.label, "must match its months");
    });
  }

  const tierTotal = tiers.reduce((a, t) => a + t.arr, 0);
  console.assert(tierTotal === 14_200_000, "Tier ARR must total $14.2M, got", tierTotal);

  const segTotal = segments.reduce((a, s) => a + s.arr, 0);
  console.assert(segTotal === 14_200_000, "Segment ARR must total $14.2M, got", segTotal);

  const netMrr =
    sum(mrrMovement.new) +
    sum(mrrMovement.expansion) +
    sum(mrrMovement.contraction) +
    sum(mrrMovement.churned);
  console.assert(netMrr === 266_000, "Net MRR movement must be +$266K, got", netMrr);

  const churnSum = churnReasons.reduce((a, r) => a + r.share, 0);
  console.assert(Math.abs(churnSum - 1) < 1e-9, "Churn reasons must sum to 100%, got", churnSum);
}

function sum(a) {
  return a.reduce((x, y) => x + y, 0);
}
