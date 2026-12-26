// Public demo data. Replace this module with a public snapshot or a request to a Function.
const depots = [
  "Beacon",
  "Cedar",
  "Docklands",
  "Eastbank",
  "Harbor",
  "Northgate",
  "Riverside",
  "Summit",
];
export const readings = depots.flatMap((depot, site) =>
  Array.from({ length: 90 }, (_, day) => {
    const demand = 280 + site * 14 + Math.round(30 * Math.cos(day / 4 + site));
    const sunshine = 52 * Math.sin(day / 3) + 32 * Math.sin(day / 1.7 + site);
    const generation =
      310 + ((site * 43) % 120) + Math.round(sunshine + 35 * Math.sin(day * 13 + site));
    return {
      depot,
      date: new Date(Date.UTC(2026, 3, 1 + day)).toISOString().slice(0, 10),
      generation,
      demand,
    };
  }),
);
