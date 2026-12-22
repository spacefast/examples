# Drift

[Open the live site](https://cli.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fcli) or [start from the prompt](./prompt.md).

A homepage for a fictional open-source developer tool, *Drift*, a database-migration CLI,
built as a small static **Astro** project. It is designed like a code review: paper white,
with diff green and diff red as the only colours. Under the headline and a working
**copy-to-clipboard install command** sits a split diff that replays one migration in three
steps, from `schema.ts` to the SQL file Drift writes. You can replay it, pause it or step
through it. The diff is highlighted at build time with Astro's Shiki `<Code>`, so the page
shows the finished result without JavaScript. Below it are the four quick-start commands, a
plain list of what Drift does, and links to the docs and community.

Type is Martian Mono and Albert Sans. Every word, command and diff line lives in
`site/src/data/site.ts`. Build with `bun install && bun run build`. The copy-paste prompt
that produces it lives in [`prompt.md`](./prompt.md).
