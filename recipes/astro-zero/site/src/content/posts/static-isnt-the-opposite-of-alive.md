---
title: Static is not the opposite of alive
dek: Prerendering describes when HTML is built, not whether a page can accept input.
date: 2026-06-14
tags: ["architecture", "the web"]
---

"Static" started as a filesystem term: files written ahead of time and served
unchanged between requests. Over time it picked up a second meaning: inert
brochure pages with no interactivity.

That confusion leads to bad architecture. Static tells you *when* the HTML was
produced, not what the page can do once it opens in a browser.

## Split work by when it is known

Every region of a page has a clear answer to one question: when does this value
change?

An essay's title, body text, and stylesheet are known the moment you finish
editing. Re-rendering them on a server at 200 requests per second adds latency
and failure modes without making the text more accurate.

A comment thread is different. It changes whenever a reader posts, so it has to
be fetched and updated live. Prerender what is settled; query what changes.

## Why teams avoided comments

For years, adding comments to a static site meant running a separate backend,
provisioning a database, and managing deploys just to store a few hundred short
replies. Most blogs skipped comments altogether or embedded heavy third-party
iframes.

## Keep the seam small

When the prerendered document and the live thread deploy together, the contract
between them shrinks to one identifier: the post slug.

The build owns the prose, layout, and metadata. The runtime owns comments,
reactions, and moderation. Rewriting a paragraph does not touch the database,
and posting a comment does not bust the cache for the essay itself.

Treating static output as a claim ("this text is settled") leaves the runtime
free to handle only the parts that are still changing.
