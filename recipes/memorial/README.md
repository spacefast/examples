# Remembering Eleanor

[Open the live site](https://memorial.view.fast/), [remix it](https://my.spacefast.com/new?git=https%3A%2F%2Fgit.spacefast.com%2Fspacefast-examples%2Fmemorial) or [start from the prompt](./prompt.md).

A quiet memorial page for a fictional Eleanor Margaret Hayes (1942–2026), built as a
single static page with its CSS and script inside ([`index.html`](site/public/index.html)).
It opens with a cut-paper portrait and a line she used to say. Below it are her life in
five dated sentences, the service, and the memories people have left. Visitors can leave
one of their own, and it appears once the family approves it. `prompt.md` is the
copy-paste prompt that recreates the site from a few answers.

## Read the replies

[`site/sp/replies.ts`](site/sp/replies.ts) stores each memory in a private table.
Sign in to the Space as an editor and open `/inbox` to read them or download a CSV. Entries stay hidden until you choose **Show on the wall**.
The form sends no email. [Queue a notification](https://spacefast.com/docs/jobs) if you want one.
Delete the `<example-notice>` element from the form before using this example for a real site.

```sh
cd site
npx --yes spacefast@0.19.0 dev
```
