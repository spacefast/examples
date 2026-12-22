# Pitch In

A to-do list shared by everyone who can open the Space. It is a small full-stack
example with a database, sign-in, live updates and an HTTP endpoint. There is no
build step and nothing to install.

- Anyone can read the list. Open it in two browsers and changes appear in both.
- Signed-in people add items and can edit, finish or delete their own. Editors
  can change every item.
- `/status` calls `GET /api/status`, which counts the items in the database.

## Run it

```sh
cd site
npx --yes spacefast@0.17.0 dev
```

Open the address it prints and choose **Open the list**. **Sign in to edit** in the
development toolbar signs you in as the Space's owner, who can change every item.
To check the ownership rule, add two users with the Subscriber role in WordPress
admin and sign in as each one in a separate browser profile.

## Where things are

| File | What it does |
| --- | --- |
| [`site/public/index.html`](site/public/index.html) | The landing page at `/`. |
| [`site/sp/items.ts`](site/sp/items.ts) | The table and every write. Each change checks the owner on the server. |
| [`site/sp/app/list/page.tsx`](site/sp/app/list/page.tsx) | The list. The form sits outside `<Live>`, so an update never clears what you are typing. |
| [`site/sp/app/list/[id]/page.tsx`](site/sp/app/list/%5Bid%5D/page.tsx) | Edit or delete one item. |
| [`site/sp/app/api/status/route.ts`](site/sp/app/api/status/route.ts) | The endpoint behind `/status`. |

The add form carries a submission ID. If the response is lost and someone sends
the form again, the server returns the first result instead of adding a second item.

Publish `site/` with `npx --yes spacefast@0.17.0 publish . --wait`.

Live: <https://zero-perfect.view.fast/>
