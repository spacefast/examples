---
title: Why I still write in plain Markdown
description: Writing apps come and go. A folder of plain text files still opens everywhere and works with the tools already on my machine.
pubDate: 2026-05-14
tags: ['writing', 'tools', 'essays']
---

Every couple of years I try a new writing app with a built-in database,
backlinks, and cloud sync. A few months later I export everything back to a
folder of `.md` files.

The reason is simple: I lost a folder of notes in 2017 when an app shut down and
left behind a proprietary export I could not open cleanly. Plain text does not
have that problem.

## The entire syntax I use

```markdown
# A heading

A paragraph with **bold**, *italic*, and a [link](https://example.com).

- a list
- of things

> a quote worth keeping

`inline code`, and a fenced block:

​```js
const durable = true;
​```
```

A Markdown file from 2011 renders the same way today, and it is still readable
if nothing renders it at all.

## Standard tools work out of the box

When drafts live as plain files, the operating system already has search,
history, and backups.

```bash
# Count words published this year.
cat content/posts/2026-*.md | wc -w

# Find posts where I hedged.
grep -rln "I think maybe" content/posts/

# List unfinished drafts, oldest first.
grep -rl "draft: true" content/posts/ | xargs ls -t | tail
```

Version history is `git log`, search is `grep`, and backups take almost no disk
space.

## Keeping structure separate from layout

Rich editors encourage tweaking fonts and spacing mid-sentence. Markdown records
only headings, paragraphs, lists, and code blocks; a separate stylesheet decides
how they look later.

Markdown is still awkward for wide tables, footnotes, and spreadsheets, so I use
other tools for those. For articles, docs, and long drafts, plain text is the
format I expect to still open twenty years from now.
