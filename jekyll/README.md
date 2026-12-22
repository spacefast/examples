# Jekyll on Spacefast

[Open the live site](https://jekyll-blog.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fjekyll-blog).

Choose this example for a Markdown blog with dated posts and Liquid layouts.
[Small Hours](./index.md) lists the posts in [`_posts/`](./_posts/), using
[`_layouts/default.html`](./_layouts/default.html) for the navigation and footer.

Use the [Spacefast CLI](https://spacefast.com/docs/cli/), Ruby 3.3, and the
Bundler version in [`Gemfile.lock`](./Gemfile.lock). Run these commands from
this directory.

```sh
sf build --dry-run
sf build
```

[Framework detection](https://spacefast.com/docs/guides/frameworks/) finds
[`_config.yml`](./_config.yml) and the [Gemfile](./Gemfile). The CLI installs
gems with Bundler, builds with `JEKYLL_ENV=production`, and packs `_site/`.
Check that `_site/notes/static-is-a-feature/index.html` exists. The
`permalink` setting gives each post a stable URL without its date.

For local editing, run `bundle install` and `bundle exec jekyll serve`.
Open `/about/` and follow a post from the homepage. Jekyll hides future-dated
posts by default. Stop the server before running `sf publish` from this
directory.
