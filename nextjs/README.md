# Signal Desk · Server-rendered Next.js

[Open the live site](https://signal-desk.space.fast/) or [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fsignal-desk).

Use Node.js 24. The commands below run the
[Spacefast CLI](https://spacefast.com/docs/cli/) with `npx`.
From this directory, install the locked packages and start Next.js.

```sh
npm ci
npm run dev
```

Choose **Remember this browser**, then refresh. The greeting persists while the
request time changes. **Forget this browser** clears the session cookie.
[The home page](app/page.tsx) reads it with `cookies()` and changes it in a
Server Action. The marker stores no identity and grants no access.

Open `/api/pulse` for JSON, then try `/notes/runtime-boundaries` and an unknown
slug to compare a field note with the custom 404.

Run `npx --yes spacefast@0.17.0 build` to package locally. For the pinned
Next.js 16.4 release the CLI supplies the deployment adapter, runs OpenNext
and packages a Worker alongside the static assets. Run
`npx --yes spacefast@0.17.0 publish --target preview` here to try that version
on a Space. For a files-only site, see [the static export](../nextjs-static/).
