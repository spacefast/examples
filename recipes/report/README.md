# The state of the indie web 2025

[Open the live site](https://report.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Freport) or [start from the prompt](./prompt.md).

An annual survey report for a fictional newsletter, Off-Main-Thread, about how
people who make small websites work: hours per week, team size, what they would
pay, how they build and host, where they get stuck and how they feel about it.

The page draws one dot for each of its 4,812 respondents. The dots spell the
total in the hero and rearrange themselves for each of eight questions. Choosing
an answer turns the people who gave it blue. After the questions come the
editor's notes, the method and the full counts.

All results are sample data, and the page says so. Every number lives in
`site/src/data/survey.ts`; `questions.ts` turns it into answer lists and
`site/src/scripts/crowd.ts` draws the crowd on canvas. Each question's answers
sum to the total. It is a static Astro site: `npm install && npm run build`.
Built from [`prompt.md`](./prompt.md).
