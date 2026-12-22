---
title: The underrated `<details>` element
description: Built-in disclosure widgets and accordions with keyboard support and screen-reader semantics, using four lines of HTML.
pubDate: 2026-04-16
tags: ['html', 'frontend', 'code']
---

I once reviewed a pull request that added 140 lines of React, local state,
`aria-expanded`, and a keyboard handler just to toggle a panel open and closed.

Browsers have supported `<details>` for over a decade. For most disclosure
widgets and FAQs, four lines of HTML are enough.

## Basic markup

```html
<details>
  <summary>What is your refund policy?</summary>
  <p>
    Full refund within 30 days. After that, store credit for another 30 days.
  </p>
</details>
```

Clicking `<summary>` toggles the content. `Enter` and `Space` work with the
keyboard, and screen readers announce the expanded state automatically without
extra ARIA attributes or JavaScript.

## Styling the toggle

You can replace the default disclosure triangle and style the open state using
the `details[open]` attribute selector.

```css
details {
  border: 1px solid var(--line);
  border-radius: 0.6rem;
  padding: 0 1rem;
}

/* Hide the default marker. */
summary {
  list-style: none;
  cursor: pointer;
  padding: 1rem 0;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
summary::-webkit-details-marker {
  display: none;
}

/* Draw a plus sign that rotates when open. */
summary::after {
  content: '+';
  font-size: 1.4rem;
  transition: transform 0.2s ease;
}
details[open] summary::after {
  transform: rotate(45deg);
}
```

Because the browser reflects open state onto the `[open]` attribute, CSS handles
the visual change directly.

## Exclusive accordions

Giving several `<details>` elements the same `name` attribute makes them
mutually exclusive, so opening one closes the others:

```html
<!-- Shared name allows only one item open at a time. -->
<details name="faq">
  <summary>Do I need an account?</summary>
  <p>No. You can publish first and claim the URL afterwards.</p>
</details>

<details name="faq">
  <summary>Can I use my own domain?</summary>
  <p>Yes. Point a CNAME record at your Space.</p>
</details>
```

## Listening for state changes

When you need to lazy-load media or record an event when a panel opens, listen
for the native `toggle` event instead of rebuilding the control:

```js
document.querySelectorAll('details').forEach((d) => {
  d.addEventListener('toggle', () => {
    if (d.open) console.log('opened', d.querySelector('summary').textContent);
  });
});
```

Before writing a custom accordion component, check if `<details>` covers the
requirements. Usually it does.
