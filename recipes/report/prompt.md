Build me a **long-form annual community survey report** — a scrollable “State of …”
write-up that asks one question at a time and shows the people behind each
answer — as an **Astro site** (static, no SSR).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What community or audience is this survey for?
2. How many people responded, and when did the survey run?
3. What are the 3–4 headline questions or findings you want to feature?
4. What questions did you ask, and what were the answers?

**Then build a complete, polished, responsive report with:**

- **One crowd of dots.** Draw one dot per respondent on a canvas and keep the
  same dots all the way down the page. In the hero they spell the number of
  respondents. At each question they walk from their last formation to a new one.
- **Eight questions, one per screen**, each with the question as a large heading,
  a list of answers with their numbers on the left, and the crowd on the right.
  Every answer is a button: press it and the people who gave it turn blue, with
  one sentence underneath giving the count and share. Use a different formation
  for each kind of question:
  - columns for ordered answers, such as hours per week
  - packed circles for categories, such as team size and country
  - rows for amounts, such as what people would pay
  - one disc split into would again, would not and everyone else for choices
    people can regret
  - a block that fills from the left, with a line marking last year's level, for
    anything you asked before
  - the people who picked an answer stepping out of the crowd, for where they
    get stuck
  - five columns from strongly disagree to strongly agree for statements
- **What changed**: four short notes from the editor, each led by one figure.
- **How this survey was run**: who answered, how they were invited, the dates,
  the completion rate, and an honest note that the audience picks itself.
- **Full counts** for every question, each with its total, and a share link.
- A dark bar of question names that sticks to the top, marks the current one
  and scrolls sideways on phones.

**Design & content notes:**

- Lemon yellow page, near-black dots and text, one strong blue for the people
  being asked about. Familjen Grotesk throughout, with very large headings. No
  cards, photos, icons or gradients.
- Keep every number in one data file. Each single-choice question must add up to
  the number of respondents, and the text must agree with the counts.
- Draw the crowd with one small script and no charting library. Give each canvas
  a text alternative, announce the sentence when an answer is chosen, and keep
  the numbers in the page as text.
- With `prefers-reduced-motion`, the dots appear in place instead of walking.
- If I don't give you real results, invent believable ones, say near the method
  that the report shows sample data, and don't give figures about real companies
  or products.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="report"></script>
```

**Publish the finished site to Spacefast**

Put the finished public files in `./dist` with `index.html` at the root.
Check the files for private data and leave out source files, credentials
and local state. Run the Spacefast CLI from the same directory for updates.

```sh
npx --yes spacefast@0.19.0 check ./dist
npx --yes spacefast@0.19.0 publish ./dist --prebuilt --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.
