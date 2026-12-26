# Remix

Choose a project from this repository or paste a public GitHub, GitLab or
Spacefast source URL. Opening a page or reading an endpoint does not create
a Space. The Remix button opens the dashboard, which checks access and starts
an independent copy. A private or missing source will fail there.

## Local development

Run from the root of the examples checkout with Node.js, Bun and the
Spacefast CLI installed.

```sh
node remix/prepare.mjs
sf check remix
sf dev --dir remix
```

Generate the catalog again after changing catalog.json or recipe metadata
and before running `sf build remix`. The app imports the generated file from
its own sp directory. The catalog test also generates it in a fresh checkout.

The catalog includes projects that stand on their own. An addition needs an
existing project, so it stays out. A recipe copies only its site folder from
the public master branch. No Space source history, records or settings travel
with it. The preview link opens the recipe's published version, which may
differ from the branch.

## Read endpoints

| Request | Result |
| --- | --- |
| GET /api/remix/ | Projects, with their names, descriptions and folders |
| GET /api/remix/coffee-flight/ | Project details, source for createSpace, dashboard URL and prompt |
| GET /remix/coffee-flight/prompt/ | The same prompt as plain text |
| GET /api/resolve/?git=spacefast/examples/coffee-flight&ref=master | Normalized source and dashboard URL |

The JSON endpoints return a data object or an error message. An unknown
project returns 404. An unsupported address returns 400. Resolve checks the
address format locally. It never contacts the Git provider.

## Share a page

- `/remix/coffee-flight/` opens the example and its copyable agent prompt.
- `/spacefast/examples/coffee-flight/?ref=master` selects a GitHub folder.
- `/gitlab.com/group/project/-/tree/main/site/` selects a GitLab folder.
- `/~/examples/example/` selects a Space with shared source.

Use simple path segments made of letters, numbers, dots, hyphens and
underscores. Use a tree URL or a separate ref, never both. Spacefast sources
use main. The dashboard resolves nested GitLab namespaces and branch names.
