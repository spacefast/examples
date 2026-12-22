# Ironclad Barber Co.

[Open the live site](https://barber.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fbarber) or [start from the prompt](./prompt.md).

A one-page site for a Brooklyn barbershop. The first screen is the shop's painted
price board: eight services with their prices at sign size. Tapping a price loads that
service into the booking form. A barber pole beside the board turns while the shop is
open, worked out in Brooklyn time. Below are the four barbers, shop photos, and hours
with today highlighted. Plain HTML, CSS and a little JavaScript with no build step.
Built from `prompt.md` and published to Spacefast. See `meta.json` for the live link.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each booking request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```
