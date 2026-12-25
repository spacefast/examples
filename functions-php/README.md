# Move PHP Functions to JavaScript Workers

[Open the live site](https://functions-lab.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Ffunctions-lab).

Use this example when a static site already calls PHP endpoints and you want
to keep its URLs. Spacefast retired native PHP Functions. The original PHP
files remain beside their replacements so you can compare them. Only the
JavaScript modules run in a Worker through the
[`functions/` file router](https://spacefast.com/docs/functions/#the-functions-file-router).

| Request | Original | Worker behavior |
| --- | --- | --- |
| `POST /hello` | [hello.php](./functions/hello.php) | [hello.mjs](./functions/hello.mjs) accepts JSON or form fields and falls back to “world” for a blank name. |
| `POST /echo` | [echo.php](./functions/echo.php) | [echo.mjs](./functions/echo.mjs) returns HTTP 202 with a preview or 422 for a blank message. |
| `GET /viewer` | [viewer.php](./functions/viewer.php) | [viewer.mjs](./functions/viewer.mjs) redirects to the same Space’s session endpoint. The browser sends its cookie directly to Spacefast. |

## Test locally

Run these commands with Node.js 24 and the
[Spacefast CLI](https://spacefast.com/docs/cli/). No project dependencies are required.

```sh
node --test functions/routes.test.mjs
sf check
sf build
sf dev
```

Use a second terminal to try the handlers on the port printed by `sf dev`
(4173 by default).

```sh
curl -d 'name=Sam' http://127.0.0.1:4173/hello
curl -i --json '{"message":" "}' http://127.0.0.1:4173/echo
curl -L http://127.0.0.1:4173/viewer
```

The viewer response now uses `data.state` (`anonymous` or `authenticated`).
It reports the current browser session. Never use a value sent back by the
page to authorize an action.

Run `sf publish --target preview` to try the [interactive page](./index.html)
and the routes together. Locally, `sf dev` serves the Worker routes and
returns 404 for the static homepage.
