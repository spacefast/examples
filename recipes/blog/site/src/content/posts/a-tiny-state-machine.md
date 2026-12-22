---
title: A tiny state machine in 40 lines of JavaScript
description: Loose boolean flags let impossible UI states slip through. A 40-line state machine blocks them at the transition table.
pubDate: 2026-05-27
tags: ['javascript', 'patterns', 'code']
---

Most UI bugs I have shipped came from impossible states: a spinner still running
after a request failed, a form submitted twice, a dialog stuck halfway open.
They happen because separate booleans (`isLoading`, `hasError`, `isOpen`) allow
combinations the code never meant to support.

A small finite state machine blocks invalid transitions in about forty lines.

## The machine

```js
// Minimal finite state machine.
// `spec` maps each state to its allowed { event: nextState } transitions.
export function createMachine(spec, initial) {
  let state = initial;
  const listeners = new Set();

  function send(event) {
    const transitions = spec[state];
    const next = transitions && transitions[event];

    if (!next) {
      // Log and ignore illegal transitions instead of corrupting state.
      console.warn(`Ignored "${event}" while in "${state}"`);
      return state;
    }

    state = next;
    for (const fn of listeners) fn(state, event);
    return state;
  }

  return {
    get state() {
      return state;
    },
    send,
    can: (event) => Boolean(spec[state] && spec[state][event]),
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
```

## Modeling an async request

With explicit states, `loading` can only move to `success` or `failure`. You
cannot be loading and showing an error at the same time.

```js
const request = createMachine(
  {
    idle: { FETCH: 'loading' },
    loading: { RESOLVE: 'success', REJECT: 'failure' },
    success: { FETCH: 'loading' },
    failure: { FETCH: 'loading', RETRY: 'loading' },
  },
  'idle'
);

// Derive UI state from the single current state.
request.subscribe((state) => {
  button.disabled = state === 'loading';
  spinner.hidden = state !== 'loading';
  errorBox.hidden = state !== 'failure';
});

async function load(url) {
  if (!request.can('FETCH')) return; // Ignore double-clicks while loading.
  request.send('FETCH');
  try {
    const data = await fetch(url).then((r) => r.json());
    request.send('RESOLVE');
    render(data);
  } catch {
    request.send('REJECT');
  }
}
```

`request.can('FETCH')` prevents double submission because `loading` has no
`FETCH` transition. You do not need extra guard flags scattered through click
handlers.

## Why this beats boolean flags

Three booleans produce eight combinations when only three are valid. Every
component reading them has to know which five to ignore. A state machine lists
the valid states and transitions in one table, which works well for multi-step
forms, media players, and fetch flows without pulling in a large state library.
