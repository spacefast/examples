---
title: Writing CSS that outlives frameworks
description: Frameworks turn over every few years. Plain stylesheets built on custom properties and the cascade survive the rewrite.
pubDate: 2026-06-09
tags: ['css', 'frontend', 'code']
---

I have moved the same product across four frontend frameworks over the last ten
years. Almost all of the plain CSS survived every rewrite. The CSS-in-JS layers
and build-coupled utility wrappers had to be rebuilt each time.

CSS keeps backward compatibility seriously. Stylesheets from 2014 still render
as written. If you put design decisions in CSS instead of framework glue, you
only have to write them once.

## Custom properties for design tokens

You can run a token system out of `:root` without a build plugin.

```css
:root {
  /* Name the role, not the color value. */
  --bg: #ffffff;
  --surface: #f6f6f7;
  --text: #1a1a1d;
  --text-muted: #6b6b73;
  --accent: #3b5bdb;

  /* Modular type scale. */
  --step-0: 1rem;
  --step-1: 1.25rem;
  --step-2: 1.563rem;
  --step-3: 1.953rem;

  /* Spacing rhythm. */
  --space-2: 0.5rem;
  --space-4: 1rem;
  --space-8: 2rem;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #121214;
    --surface: #1c1c20;
    --text: #ececf0;
    --text-muted: #9a9aa3;
    --accent: #748ffc;
  }
}
```

Dark mode takes five lines because components reference semantic roles rather
than raw hex codes. Switching the theme requires zero JavaScript.

## Spacing and layout in the cascade

Instead of wrapping every block in a spacer component, let a single sibling
selector handle vertical rhythm.

```css
/* Space every direct child except the first. */
.flow > * + * {
  margin-top: var(--flow-space, var(--space-4));
}
```

Put `.flow` on an article container and paragraphs, headings, and lists space
themselves. Override `--flow-space` on any child that needs more room.

For page columns with occasional full-bleed bands, one Grid declaration replaces
three nested wrappers and a set of breakpoints:

```css
.layout {
  display: grid;
  /* Centered reading column with optional full-bleed children. */
  grid-template-columns:
    [full-start] minmax(var(--space-4), 1fr)
    [content-start] min(68ch, 100% - var(--space-8)) [content-end]
    minmax(var(--space-4), 1fr) [full-end];
}

.layout > * {
  grid-column: content;
}

.layout > .bleed {
  grid-column: full;
}
```

## Scoped rules without a build step

Native `@scope` gives you the locality people used to install CSS-in-JS for,
right inside a regular stylesheet.

```css
@scope (.card) to (.card__body) {
  /* Apply inside .card and stop at .card__body so nested content stays isolated. */
  h2 {
    font-size: var(--step-2);
    color: var(--text);
  }

  a {
    color: var(--accent);
  }
}
```

When I open an old stylesheet and the selectors still describe the page rather
than a dead component tree, I know the styling was in the right layer.
