# Even Split: tip and bill splitter

[Open the live site](https://tip.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Ftip) or [start from the prompt](./prompt.md).

A restaurant slip you calculate on. Tap a number in blue pen to change the
subtotal, tax, tip percentage or number of people, and the printed numbers follow.
The bottom of the slip is cut into one tear-off tab per person with their share.

Tip is worked out on the pre-tax subtotal unless you choose post-tax. Rounding up
to the nearest dollar shows the extra as a cushion. Sums are done in cents, and
when they don't divide evenly the slip says who pays one cent more.

Plain HTML, CSS and JavaScript, no build step, and nothing leaves the browser.
Built from `prompt.md`; the finished example is in `site/`.
