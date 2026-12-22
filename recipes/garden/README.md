# Maple Street Community Garden

[Open the live site](https://garden.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fgarden) or [start from the prompt](./prompt.md).

A single-page site for **Maple Street Community Garden**, a fictional volunteer-run
garden in Rosewood. It opens on a plan of the 48 raised beds, seen from above. Taken
beds show their crops. Open and seasonal beds are buttons, and choosing one fills in the
request form beside the plan. Below it are the four bed sizes and their fees, workdays
and events sorted by the next date, six rules, photos across the seasons and a street
map. It is plain HTML, CSS and JavaScript with no build step.
[`site/public/beds.js`](site/public/beds.js) holds the plan as data. `prompt.md` is the
copy-paste prompt that recreates the site.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each waitlist signup
and bed request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them, download a CSV, or
mark a bed taken, open or seasonal on the public plan. The plan reads the `bedChanges`
query, which returns bed numbers and statuses and nothing about the people asking.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```
