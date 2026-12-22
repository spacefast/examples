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

- A **decision box that follows the reader**: status, the one-line decision being
  asked for, owner, reviewers, target, confidence and a link to the sign-off dates.
  It stays beside the text on desktop and becomes a bar at the bottom of the
  screen on phones.
- The **architecture diagram as the main figure**, right after the title and a
  short introduction. Draw it like a blueprint: each component as a line drawing
  with its name and job, dashed borders for what runs on the device, solid for
  services, the unreliable connection between them, and the path back. Follow it
  with notes on ordering, conflicts, failure handling and observability. Make every
  label match the prose.
- The **recommendation** in one paragraph with 3–4 measurable targets.
- A precise **problem statement** and a scope section that separates goals,
  non-goals, target users, constraints, assumptions and explicit boundaries.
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
- A short **checklist** before approval, and a sign-off block with dated next steps.

**Design & content notes:**

- White page, blueprint blue for the drawing and key figures, and one approve green
  that appears only on the decision: the box, the proposed entry in the log and the
  sign-off block. IBM Plex Serif for headings, IBM Plex Sans for everything else.
- A bar of section links sticks to the top and scrolls sideways on small screens.
- Use internally consistent, realistic content based on my answers — never "lorem
  ipsum." Pick one plausible product initiative and keep component names, dates,
  owners, metrics, dependencies, and risks consistent across every section.
- Make the recommendation opinionated. Surface tradeoffs and rejected alternatives;
  do not present every option as equally good.
- Use tables only where comparison matters (milestones and risks), with captions and
  proper row and column headers. On phones, turn each row into a labelled block
  instead of a sideways scroll.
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
