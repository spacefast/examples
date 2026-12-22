# Blog with custom Spacefast Pages templates

[Open the live site](https://the-margins.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fthe-margins).

Choose this example to give Spacefast’s error and sign-in pages the same
style as a static site. The homepage and [posts](./posts/) are ordinary HTML.
[System page templates](https://spacefast.com/docs/customization/) control
what readers see when a page is missing or they need access.

```sh
sf pages validate
sf routing inspect --url /latest
sf build
sf dev
```

Open these paths on the local server. The previews use sample data, so you
can test the access page even though [`spacefast.config.ts`](./spacefast.config.ts) declares public
access. The `/latest` rule redirects to the newest essay with HTTP 302
on a published Space. `sf dev` returns 404 for it here, so check the rule with
`sf routing inspect`.

| Preview path | What to check |
| --- | --- |
| `/_spacefast/pages/404` | [`_pages/404.html`](./_pages/404.html) shows “Page not found” and intentionally returns HTTP 404. |
| `/_spacefast/pages/access` | [`_pages/access.html`](./_pages/access.html) keeps the required `<sf-access-lanes>` slot for sign-in and password forms. |
| `/_spacefast/pages/index` | [`_layout.html`](./_layout.html) wraps the built-in file listing using a single `<sf-content>` slot. |

Run `sf publish` on a Pro or Enterprise team to use the full-page templates.
On Personal or Go, omit `_pages/` from the copy you publish to avoid
`pages_templates_not_entitled`. The shared layout and [theme](./theme.json)
work on every plan. A page with its own template supplies its entire HTML
document, including its own styles.
