export const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** $14.20M, $612K */
export function short(n) {
  const size = Math.abs(n);
  return size >= 1_000_000 ? `$${(size / 1_000_000).toFixed(2)}M` : `$${Math.round(size / 1000)}K`;
}

export const signed = (n) => `${n < 0 ? "−" : "+"}${short(n)}`;

export const pct = (n, digits = 0) => `${(n * 100).toFixed(digits)}%`;

export const date = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function formatKpi(value, format) {
  if (format === "currencyM") return short(value);
  if (format === "currency0") return usd(value);
  if (format === "months") return `${value} months`;
  return pct(value, format === "pct1" ? 1 : 0);
}
