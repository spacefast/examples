import type { ResultsOutput } from "../sp/_generated/client/types";

export const films = [
  {
    id: "dunes",
    title: "Amber Dunes",
    label: "Road movie · 89 min",
    synopsis:
      "Two sisters drive a borrowed hearse across the desert to return a lost wedding ring.",
  },
  {
    id: "lunar",
    title: "Lunar Taxi",
    label: "Sci-fi · 104 min",
    synopsis:
      "On the last fare of her shift, a moon cabbie picks up a passenger who remembers Earth.",
  },
  {
    id: "pool",
    title: "Pool Season",
    label: "Comedy · 97 min",
    synopsis:
      "A retired lifeguard has one long weekend to save the town pool from becoming a car park.",
  },
] as const;

export function standings(counts: ResultsOutput) {
  const rows = films.map(({ id, title }) => ({ id, title, votes: counts[id] }));
  const total = rows.reduce((sum, row) => sum + row.votes, 0);
  rows.sort((a, b) => b.votes - a.votes);
  const leaders = rows.filter((row) => row.votes > 0 && row.votes === rows[0].votes);
  return { total, rows, leaders };
}
