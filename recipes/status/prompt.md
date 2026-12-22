Build me a **public status page for my API or developer platform** — the kind of page linked from a footer and watched during an outage (think Stripe, Slack, or OpenAI status) — as a single self-contained static site (`index.html` + `styles.css` + `app.js`, no build step, no framework).

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What's the service or company name?
2. Which components or subsystems should be listed (e.g. API, Dashboard, Webhooks, CDN, Database)?
3. What's your support email, and which time zone should sit beside UTC?
4. Is there a current incident or upcoming maintenance to show, or should it read all-clear?

**Then build a complete, polished, responsive status page with:**

- **The answer first.** The top of the page is one word, "Yes." or "No.", as large as the
  screen allows, followed by the sentence that says why ("All systems are operational." /
  "Webhooks in eu-central-1 are degraded."). Derive both from the worst component state. Give
  planned maintenance its own wording. Under it, a "Last updated" time.
- The **active incident**, if there is one, as a log, newest first: UTC time on the left,
  then Investigating, Identified, Monitoring or Resolved and what happened.
- **Components as one line each**, all on the same 90-day scale: name and what it is, a line
  with a mark on each day something went wrong, then the current state and uptime. Each mark
  links to its report below. Moving the pointer shows the same date across every line.
- **Scheduled maintenance** with each window in UTC and a local time zone.
- **Incident history** in the same log format, with severity, duration and date.
- A **subscribe** form that validates the email, shows an inline error, and confirms once
  the address is saved (and stays confirmed on reload), plus links to an RSS feed and webhook.
- A one-line footer with the support email.

**Design & content notes:**

- White page, black type, one typeface: Inter Tight. **Green, amber and red mean status and
  are used for nothing else**, so links, buttons and focus rings are black. Maintenance has no
  colour. No cards, badges, icons or shadows.
- Never rely on colour alone: every state is also written in words.
- Work out each uptime percentage from the minutes lost, not by hand.
- Keep the components, the marks and the incident reports in step: same service, same day,
  same duration.
- Write specific incident copy from my answers, with believable causes and UTC times. For an
  example page, count dates back from today so it never looks abandoned.
- Keep it accessible: semantic HTML, a labelled form, keyboard-reachable marks, AA contrast,
  44 px targets, and a layout that works at 320 px.

**Save every subscriber for real**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a private table that only
  editors can read, and a public mutation that validates the fields, limits repeat
  calls and saves one row per submission ID.
- Post the form to `/wp-json/spacepress/v1/actions/<mutation>`. Show success only
  after a 200. On an error, keep what the visitor typed and say what went wrong.
  Give the form `method="dialog"`, so a click before the script loads can't put the answers in the URL.
- Give me an editor-only `/inbox` page and a CSV download.
- Don't promise an email unless you have set up sending. [The private inbox
  guide](https://spacefast.com/docs/guides/request-inbox) has working code.
- Test it with `npx --yes spacefast@0.19.0 dev`. Open `/index.html`, because this
  version shows a WordPress page at `/` locally. The published Space serves the
  homepage at `/`. Submit once signed out, find the row
  in `/inbox` as an editor, and check that a signed-out visitor can't open `/inbox`.

**Add this exact line right before `</body>` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="status"></script>
```

**Publish the finished site to Spacefast**

Keep the pages in `public/`, with `sp/` and `spacefast.config.ts` next to that folder.
Publish the project folder, so the pages and the form's server code go live together.
Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check .
npx --yes spacefast@0.19.0 publish . --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.
