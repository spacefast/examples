// The garden plan, in 4-foot squares. "at" counts from Bergen Avenue, "row" from the
// firehouse wall. Availability comes from the same query that reads editor updates.
const BED_SIZES = {
  starter: { label: "Starter", feet: "4 × 4 ft", price: 30, long: 1 },
  standard: { label: "Standard", feet: "4 × 8 ft", price: 45, long: 2 },
  family: { label: "Family", feet: "4 × 12 ft", price: 65, long: 3 },
  accessible: { label: "Accessible", feet: "3 × 6 ft, waist-high", price: 40, long: 2 },
};

// One letter per bed: f family, s standard, t starter, a accessible. "-" is one square of
// path or shed. The path down the middle leads from the gate to the harvest table.
const PLAN_ROWS = ["--ff-fff", "--sss-sssst", "--sss-tssss", "aass-sstss", "aastt-tsstf", "aatts-fff"];

const BEDS = PLAN_ROWS.flatMap((letters, row) => {
  let at = 1;
  return [...letters].flatMap((letter) => {
    const size = { f: "family", s: "standard", t: "starter", a: "accessible" }[letter];
    const bed = { size, at, row: row + 1 };
    at += size ? BED_SIZES[size].long : 1;
    return size ? [bed] : [];
  });
}).map((bed, index) => ({ ...bed, number: index + 1 }));
