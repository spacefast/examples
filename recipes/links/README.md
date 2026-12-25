# Jess Park, link in bio

[Open the live site](https://links.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Flinks) or [start from the prompt](./prompt.md).

A mobile-first link page for a recipe developer, drawn as her recipe card box. Each link
is an index card with a tab sticking out: the meal-prep guide, this week's recipe, the
cookbook, a video, her kitchen shop and coaching. The front of the box holds the
newsletter signup, which validates the address, saves it, and remembers it in the
browser. The page is one `index.html` with inline CSS and no build step. All outside
links point at example.com. Replace them with your own.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each subscriber in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```
