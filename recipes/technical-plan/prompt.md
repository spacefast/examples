Build me a **decision-ready technical plan website** — a clear, credible artifact a
team can use to agree on scope, architecture, delivery, risks, and unresolved
decisions — as a **plain HTML & CSS** site with no framework and no build step.

**Before you build, ask me these questions in one message and wait for my answers.
If I skip anything, choose a sensible default and tell me what you chose:**

1. What are we planning, who is it for, and what user or business problem should it solve?
2. What systems, teams, constraints, and non-negotiable requirements are already known?
3. What delivery window or milestone dates matter, and how should success be measured?
4. Which decisions are already made, and which questions still need an owner?

**Then build a complete, polished, responsive plan with:**

- An **executive readout**: a one-paragraph recommendation plus compact metadata for
  status, owner, reviewers, target window, and confidence. Follow it with 3–4
  measurable success criteria.
- A precise **problem statement** and a scope section that separates goals,
  non-goals, target users, constraints, assumptions, and explicit boundaries.
- A readable **architecture section**: system context, named components, data flow,
  storage and trust boundaries, failure behavior, observability, and a diagram made
  with semantic HTML/CSS or accessible inline SVG. Make every label consistent with
  the prose.
- A phased **milestone plan** with target dates, owners, dependencies, concrete
  deliverables, and exit criteria. Include discovery/prototyping, foundations,
  rollout, and hardening rather than pretending everything ships at once.
- A ranked **risk register** with likelihood, impact, mitigation, trigger, and a
  named owner for every risk. Include product, technical, security/privacy, and
  delivery risks where relevant.
- A **decision log** that records the option chosen, alternatives considered,
  rationale, consequences, and the condition that would justify revisiting it.
- An **open-questions queue** with an owner, due date, and a note on what each answer
  unblocks. Distinguish real unknowns from decisions that have already been made.
- A short **review checklist** and next-step footer so a meeting can end with clear
  actions instead of another round of vague comments.

**Design & content notes:**

- Treat it like a high-quality engineering RFC, not a marketing landing page:
  restrained warm-neutral canvas, deep ink, one calm green accent, crisp typography,
  subtle dividers, and generous whitespace. Use color for meaning, never decoration.
- Add a compact document navigation that stays useful on desktop and becomes a
  touch-friendly, horizontally scrollable section index on small screens.
- Use internally consistent, realistic content based on my answers — never "lorem
  ipsum." Pick one plausible product initiative and keep component names, dates,
  owners, metrics, dependencies, and risks consistent across every section.
- Make the recommendation opinionated. Surface tradeoffs and rejected alternatives;
  do not present every option as equally good.
- Use tables only where comparison matters (milestones and risks). Keep them
  responsive without shrinking text below a readable size, and include captions and
  proper row/column headers.
- Keep it accessible: semantic landmarks and headings, a skip link, visible keyboard
  focus, descriptive link text, strong contrast, no color-only status signals, and a
  print stylesheet that preserves the plan's structure.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="technical-plan"></script>
```

**Publish the finished site to Spacefast**

Put the finished public files in `./site` with `index.html` at the root.
Check the files for private data and leave out source files, credentials
and local state. Run the Spacefast CLI from the same directory for updates.

```sh
npx --yes spacefast@0.19.0 check ./site
npx --yes spacefast@0.19.0 publish ./site --prebuilt --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.
