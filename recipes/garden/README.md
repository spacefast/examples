# Maple Street Community Garden

A single-page site for **Maple Street Community Garden**, a fictional volunteer-run
garden in Rosewood. It opens on a plan of the 48 raised beds, seen from above. Taken
beds show their crops. Open and seasonal beds are buttons, and choosing one fills in the
request form beside the plan. Below it are the four bed sizes and their fees, workdays
and events sorted by the next date, six rules, photos across the seasons and a street
map. It is plain HTML, CSS and JavaScript with no build step.
[`site/public/beds.js`](site/public/beds.js) holds the layout and prices. `prompt.md` is the
copy-paste prompt that recreates the site.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each waitlist signup
and bed request in a private table.
Sign in to the Space as an editor and open `/inbox` to read them, download a CSV, or
mark a bed taken, open or seasonal on the public plan. The plan reads the `bedChanges`
query, which returns bed numbers, availability and whether someone has asked.
Set the initial open and seasonal beds in `initialState` in the same file.
Both the public map and the request form use this availability.
If a request loses its confirmation, retry with the same answers to recover the
original result. If the server says a bed is taken, the form keeps the visitor’s
details and returns to the general waitlist. Publish the page and its SpacePress actions
together so the map receives all 48 beds.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```
