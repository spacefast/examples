# Milestone: savings goal calculator

Milestone works out how much to save each month to reach a goal by a date. The
answer is a jar with a ruler in money beside it. Its level is the balance you'd
have by the target month, split into starting balance, contributions and
interest. Drag the level and the monthly amount and the finish date change with it.

Below the jar are the balance over time and a year-by-year table. Deposits land
at the end of each month and interest compounds monthly. It handles 0% cash, a
goal already met, growth from interest alone, a date that has passed and an
amount that never gets there.

Plain HTML, CSS and JavaScript with the jar and chart drawn in SVG. Inputs stay
in `localStorage`. Built from `prompt.md`; `meta.json` has the live link.
