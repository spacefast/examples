# Tap-through

[Open the live site](https://qr.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fqr) or [start from the prompt](./prompt.md).

The page a printed QR code opens, built here as Northbound Coffee Roasters' reorder page
for a bag of Cascadia Blend. You scanned the bag, so the page is the bag. Its front fills
the phone, with the grind choice, the reorder button and the promo code on the label.
Scroll for the back panel: a brew guide, the cafe, wholesale contact, and a QR code the
page draws from its own URL. On a desktop the two sides stand next to each other.

Plain HTML, CSS and JavaScript with no build step. The bag is drawn in CSS and SVG. Each
coffee's colour is one variable, `--origin`, at the top of
[`site/assets/styles.css`](site/assets/styles.css). `prompt.md` builds the same kind of
page for any brand.
