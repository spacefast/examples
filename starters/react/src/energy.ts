export type Reading = { depot: string; date: string; generation: number; demand: number };

export function summarize(rows: Reading[]) {
  const generation = rows.reduce((sum, row) => sum + row.generation, 0);
  const demand = rows.reduce((sum, row) => sum + row.demand, 0);
  return { generation, demand, balance: generation - demand };
}

export const periods = [7, 30, 90];

export function report(rows: Reading[], query: URLSearchParams) {
  const depots = [...new Set(rows.map((row) => row.depot))].sort();
  const depot = depots.find((name) => name === query.get("depot")) ?? "";
  const period = periods.find((days) => String(days) === query.get("days")) ?? 30;
  const sort = query.get("sort") === "depot" ? "depot" : "balance";
  const dates = [...new Set(rows.map((row) => row.date))].sort().slice(-period);
  const selected = rows.filter((row) => row.date >= dates[0] && (!depot || depot === row.depot));
  const daily = Array.from(
    Map.groupBy(selected, (row) => row.date),
    ([date, group]) => ({
      date,
      ...summarize(group),
    }),
  ).sort((a, b) => a.date.localeCompare(b.date));
  const sites = Array.from(
    Map.groupBy(selected, (row) => row.depot),
    ([depot, group]) => ({
      depot,
      ...summarize(group),
    }),
  ).sort(
    (a, b) => (sort === "balance" ? b.balance - a.balance : 0) || a.depot.localeCompare(b.depot),
  );
  return { depots, depot, period, sort, dates, daily, sites, ...summarize(selected) };
}

export const number = new Intl.NumberFormat("en-US").format;
export const signed = new Intl.NumberFormat("en-US", { signDisplay: "exceptZero" }).format;
export const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
