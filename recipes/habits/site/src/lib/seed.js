import { today, addDays, toKey } from "./date.js";

// Makes a believable year of history for the first visit. Each habit gets its own
// rhythm and an unbroken run up to yesterday; today is left for the visitor.
function buildHistory({ days = 364, base, weekendDelta = 0, recentStreak = 0 }) {
  const done = {};
  const t = today();
  for (let i = days; i >= 0; i -= 1) {
    const d = addDays(t, -i);
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const p = Math.min(0.96, Math.max(0.04, base + (isWeekend ? weekendDelta : 0)));
    if (Math.random() < p) done[toKey(d)] = true;
  }
  for (let i = 1; i <= recentStreak; i += 1) {
    done[toKey(addDays(t, -i))] = true;
  }
  return done;
}

export function seedState() {
  return {
    title: "Alex's habits",
    weekStart: 1, // Monday
    theme: "light",
    habits: [
      {
        id: "h_workout",
        name: "Workout",
        emoji: "",
        color: "sunset",
        frequency: { type: "weekly", timesPerWeek: 4 },
        createdAt: toKey(addDays(today(), -364)),
        done: buildHistory({ base: 0.55, weekendDelta: 0.18, recentStreak: 3 }),
      },
      {
        id: "h_read",
        name: "Read 20 pages",
        emoji: "",
        color: "violet",
        frequency: { type: "daily" },
        createdAt: toKey(addDays(today(), -364)),
        done: buildHistory({ base: 0.78, weekendDelta: -0.05, recentStreak: 9 }),
      },
      {
        id: "h_meditate",
        name: "Meditate",
        emoji: "",
        color: "ocean",
        frequency: { type: "daily" },
        createdAt: toKey(addDays(today(), -364)),
        done: buildHistory({ base: 0.7, recentStreak: 5 }),
      },
      {
        id: "h_water",
        name: "Drink water",
        emoji: "",
        color: "green",
        frequency: { type: "daily" },
        createdAt: toKey(addDays(today(), -364)),
        done: buildHistory({ base: 0.86, recentStreak: 14 }),
      },
    ],
  };
}
