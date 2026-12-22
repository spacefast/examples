---
title: The first three hundred milliseconds
dek: Ship the settled text immediately, and write clear copy for every live state.
date: 2026-08-09
tags: ["design", "performance"]
---

Almost every page with live data has a 300-millisecond gap where the layout has
rendered and the API response has not arrived yet. Most sites drop a spinner
into that gap and move on.

A spinner hides the structure of the page and shifts the layout when real
content finally paints, pushing paragraphs down while someone is mid-sentence.

## Send what you already know

When the article ships as HTML, the reader can start reading on the first paint
before any JavaScript executes. Only the live comment region needs to ask the
server for updates.

## Design all three live states

The comment area still goes through three states, and each needs deliberate
words and stable geometry:

- **Loading:** keep the section heading and reply form visible and focusable
  immediately, so a reader who already knows what to write can type at 40 ms.
  Match skeleton heights to real comments so nothing jumps when data arrives.
- **Empty:** most posts have zero comments for most of their life. Write a clear
  prompt inviting the first note instead of leaving an awkward blank box.
- **Offline or failed:** if a request times out on hotel Wi-Fi, say so plainly
  and keep retrying. Silent failure looks identical to an empty thread, making
  an active discussion look deserted.

A 240 ms API call still feels broken if it shoves the page down 400 pixels.
Reserve the vertical space and treat loading, empty, and error states as real
interface copy.
