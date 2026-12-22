Build me a **small to-do list that everyone with the link shares** as a Spacefast app
in TypeScript, with a database, sign-in and live updates. No build step and no npm
packages.

**Before you build, ask me these questions in one message and wait for my answers. If I skip anything, choose a sensible default and tell me what you chose:**

1. What should people track together instead of to-dos?
2. What should the app be called?
3. Should everyone see every item, or only their own?

**Then build these pages:**

- `/`: a static page in `public/index.html` whose first screen is the list itself. A
  small script fetches `/list/`, puts its form and items on the page, and refreshes the
  items every ten seconds without touching a draft. Show ruled empty lines while it
  loads and a clear message with a link to the list if it fails. Without JavaScript the
  page links to the list. Say in one short paragraph who can read and change what.
- `/list`: the list, newest first, 50 items to a page. Signed-in people get an add
  form. Everyone else gets a sign-in link that brings them back here. Include an
  empty state.
- `/list/[id]`: edit or delete one item. Return 404 to anyone who can't change it.
- `/status`: calls `GET /api/status` and shows the result, with a button to check
  again and a clear message when the request fails.

**Keep the rules on the server**

- Add an `app` to `spacefast.config.ts`. In `sp/`, define a table with a title, a done
  flag and an owner ID. Anyone who can open the Space can read it. Turn off direct
  writes, so every change goes through a mutation.
- Take the owner from the signed-in user, never from the form. People change only
  their own items. Editors change any item. Check this inside every mutation, not only
  in the page.
- Trim the title and allow 1 to 160 characters. On an error, say what is wrong and keep
  what the person typed.
- Put a submission ID in the add form and wrap the write in `ctx.once`, so sending the
  form again after a lost response never adds a second item.
- `GET /api/status` returns the open, done and total counts from the database and the
  current time as JSON, with `Cache-Control: no-store`.

**Make it live and easy to use**

- Wrap the list in `<Live>` and keep the add form outside it, so an update never clears
  a draft. Use plain `<a>` links to the list. A `<Live>` region starts listening when
  the page loads in full.
- Use regular forms bound to the mutations, so adding, editing, finishing and deleting
  all work without JavaScript.
- Put a sign-out link in the header that works in one click. Render WordPress's
  `core/loginout` block with `<Content>`, because a plain logout link asks "Do you really
  want to log out?" first. Change its label to "Sign out" with a `the_content` filter in
  `sp/server.ts`.

**Make it look like a list on a fridge door**

- Every page is one white sheet held to an enamel-white door by a red and a blue round
  magnet, with light blue rules under each item. Add a door handle on wide screens and
  no other decoration.
- Use Kalam, a handwriting font, only for what people write, and Mukta for everything
  else. People write on the top line of the sheet, a single thick rule and not a box.
- Finishing an item sticks a blue magnet on it. Items you can change have a solid ring
  and items you can't have a dotted one. Red marks actions and blue marks done.
- One column, a dark version, labeled fields, visible focus, 44px targets and no
  sideways scrolling at 320px.

[Queries and mutations](https://spacefast.com/docs/actions), [forms](https://spacefast.com/docs/forms)
and [HTTP routes](https://spacefast.com/docs/http-routes) have working code.

**Test it with `npx --yes spacefast@0.19.0 dev`**

- Open the list in two browsers. Add an item in one and watch it appear in the other.
- With two ordinary accounts, check that neither can change the other's item, even by
  calling the mutation directly. Check that a signed-out visitor can't write at all.
- Turn JavaScript off and add, edit, finish and delete an item.

**Add this exact line right before `</body>` in `public/index.html` so the site carries its badge:**

```html
<script src="https://spacefast.com/badge.js" data-example="zero-perfect"></script>
```

**Publish the finished app to Spacefast**

Keep the landing page and stylesheet in `public/`, with `sp/` and `spacefast.config.ts`
next to that folder. Publish the project folder, so the pages and server code go live
together. Check the files for private data and leave out credentials and local state.

```sh
npx --yes spacefast@0.19.0 check .
npx --yes spacefast@0.19.0 publish . --wait
```

Give me the published URL. If I'm not signed in, the CLI starts a temporary
account. Its Spaces are private and expire, so tell me to run
`npx --yes spacefast@0.19.0 open --dashboard` and add my email before I share
the link. Keep `.spacefast/` out of Git.
