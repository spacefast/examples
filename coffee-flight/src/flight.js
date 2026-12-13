export const stages = ["Label cups", "Taste", "Locked", "Results"];

export function prepare(samples) {
  const cups = [];
  const codes = new Set();
  for (const [sample, { pours }] of samples.entries()) {
    for (let pour = 0; pour < pours; pour++) {
      let code;
      do {
        code = Math.floor(Math.random() * 900) + 100;
      } while (codes.has(code));
      codes.add(code);
      cups.push({ code, sample, notes: "", score: null });
    }
  }
  cups.sort((a, b) => a.code - b.code);
  return { created: Date.now(), stage: 0, samples, cups };
}

export function observe(flight, code, changes) {
  if (flight.stage !== 1) throw new Error("Tasting is closed.");
  const cups = flight.cups.map((cup) => {
    if (code !== cup.code) return cup;
    const { score = cup.score, notes = cup.notes } = changes;
    if (
      score !== null &&
      score !== "skip" &&
      (!Number.isInteger(score) || score < 0 || score > 5)
    ) {
      throw new Error("Choose a whole number from 0 to 5.");
    }
    return { ...cup, notes, score };
  });
  return { ...flight, cups };
}

export function complete(flight) {
  return flight.cups.every((cup) => cup.score !== null);
}

export function advance(flight) {
  if (flight.stage === 1 && !complete(flight)) throw new Error("Score or skip every cup.");
  if (flight.stage >= 3) throw new Error("This flight is finished.");
  return { ...flight, stage: flight.stage + 1 };
}

export function results(flight) {
  if (flight.stage !== 3) throw new Error("Reveal the coffees first.");
  return flight.samples.map(({ name }, index) => {
    const cups = flight.cups.filter((cup) => cup.sample === index);
    const scored = cups.filter((cup) => cup.score !== "skip");
    const total = scored.reduce((sum, cup) => sum + cup.score, 0);
    return { name, cups, count: scored.length, mean: scored.length ? total / scored.length : null };
  });
}
