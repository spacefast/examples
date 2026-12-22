// The garden plan, in 4-foot squares. "at" counts from Bergen Avenue, "row" from the
// firehouse wall. Changes made in /inbox are laid over this when the page loads.
const BED_SIZES = {
  starter: { label: "Starter", feet: "4 × 4 ft", price: 30, long: 1 },
  standard: { label: "Standard", feet: "4 × 8 ft", price: 45, long: 2 },
  family: { label: "Family", feet: "4 × 12 ft", price: 65, long: 3 },
  accessible: { label: "Accessible", feet: "3 × 6 ft, waist-high", price: 40, long: 2 },
};

// One letter per bed: f family, s standard, t starter, a accessible. "-" is one square of
// path or shed. The path down the middle leads from the gate to the harvest table.
const PLAN_ROWS = ["--ff-fff", "--sss-sssst", "--sss-tssss", "aass-sstss", "aastt-tsstf", "aatts-fff"];
const OPEN_BEDS = [9, 20, 27, 36, 45];
const SEASONAL_BEDS = [4, 13, 18, 24, 31, 38, 43];

const BEDS = PLAN_ROWS.flatMap((letters, row) => {
  let at = 1;
  return [...letters].flatMap((letter) => {
    const size = { f: "family", s: "standard", t: "starter", a: "accessible" }[letter];
    const bed = { size, at, row: row + 1 };
    at += size ? BED_SIZES[size].long : 1;
    return size ? [bed] : [];
  });
}).map((bed, index) => {
  const number = index + 1;
  const state = OPEN_BEDS.includes(number) ? "open" : SEASONAL_BEDS.includes(number) ? "seasonal" : "taken";
  return { ...bed, number, state, asked: false };
});
