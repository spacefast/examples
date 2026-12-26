# Proofroom

A design studio can send an image or PDF to one client, discuss the file and collect a decision. A revision gets a new file, discussion and decision. The original review stays on record.

## Run locally

Use Node.js 24 or newer and pnpm. From this directory run

```sh
pnpm install --frozen-lockfile
pnpm typecheck
node tests/dev.mjs
```

The [SpacePress config](spacepress.config.ts) sets the site name and colors. After changing the data model or actions, run `pnpm generate` and review the client types and migrations in `sp/_generated`.

Wait for **Proofroom private storage ready**. Studio’s local PHP server ignores Apache access rules, so an ordinary `sf dev` may refuse private uploads. This launcher runs CLI 0.19.0 in a project-specific directory under `~/.spacefast/proofroom-local`. It copies [a local WordPress plugin](tests/private-storage.php) into the development site to select a private directory beside the WordPress root via `sp_private_dir`. The plugin is only for local Studio. On Spacefast the host configures private storage.

Open the local app as a WordPress administrator or editor. **Create sample project** uploads three original images to the private bucket and creates an internal Rill Coffee project. Click a file to read its discussion. You can archive the sample, then restore it from Projects. No client can see the sample.

## Review a real delivery

1. Give the client a separate subscriber account in the same Space. Ask them to sign in and choose **Request access**. Verify the account number with the client through a trusted channel. Display names alone can be ambiguous.
2. As an editor, choose **New project** from Projects. Incoming registration requests appear in the open form through SpacePress Live. Name the project, select the verified account and choose **Create project**. When the project opens, choose **Share proof**. Add a title, select one PNG, JPEG, WebP or PDF up to 8 MiB and choose **Share file**. Images have an inline preview. Download PDFs for review.
3. Share the project page URL, which contains only project and proof IDs. No email is sent. The client can leave messages, approve the file or explain a change request. Use the refresh button to check for replies.
4. Share a new proof for a revision. Each file accepts one client decision. Archive a finished project to prevent further client access and comments. Restoring it gives the same client access again.

## Resume an interrupted share

The sample images use the SpacePress file client. For client work, [the upload code](browser/transfer.ts) uses the SpacePress signed upload API. The browser sends the filename, byte count and SHA-256 digest to `POST /files/proofs/upload` using the WordPress session the page provides. It sends the file to the signed URL with a single `PUT` without cookies. This protocol supports receipt replay, which the multipart file client in SpacePress 1.0.1 lacks.

If the transfer is unconfirmed, keep the same file selected and retry in the open dialog within five minutes. SpacePress accepts the same signed upload again and returns its original receipt. Closing the dialog or waiting past expiry loses that retry link. A transfer with no confirmed receipt can then leave a private file that the app cannot recover.

Once the browser receives the file ID, Proofroom records a private draft for the uploader in the original project. If that first save fails, retry in the same tab. Where session storage is available, the tab remembers the latest unconfirmed numeric file ID for that account and project across reloads. A recovered file uses its filename as the title when the original title was never saved.

If sharing fails after the draft is saved, reopen the project as the uploader and choose **Resume sharing**. Restore an archived project first. Check the client, project and file title before confirming. Retrying uses the existing file. If sharing already succeeded, the server returns the original delivery. A client cannot see a pending draft.

## Permissions and limits

Each Space is one studio. All editors and administrators can manage all projects. The client of a project is a single account and cannot be changed after creation. Starting a new project for a different client keeps previous conversations private.

Only the registration list allows direct reads. Its viewer rule shows subscribers their own registration and lets editors see all registered accounts. The [React workspace](browser/App.tsx) subscribes with `useLive` and runs typed actions through the generated SpacePress client. Every write goes through a mutation. The [table rules](sp/data.ts) follow references from feedback to proof to project and filter by the signed-in account and archive status. Only the uploader can read a pending upload.

Registration uses `once` with the signed-in account ID. A unique key prevents simultaneous reviews from recording two decisions for one proof. Only staff can upload, and only the uploader can attach that upload to a project. The bucket refuses direct client reads. After verifying project access, the server can issue a signed download URL for five minutes. Anyone holding that URL can use it until expiry, even after archiving. Share the project page instead.

The workspace shows up to 100 recent projects, registered clients, files per project, pending uploads per editor and project, and messages per file. Archive retains records and files. Approvals record a design decision and do not provide legal signatures or payment processing.

## Verify the workflow

From the repository root, install the browser harness and run it against a disposable local WordPress site

```sh
pnpm --dir scripts/apps install --frozen-lockfile
pnpm --dir scripts/apps exec playwright install chromium
node scripts/apps/run.mjs client-portal
```

The test uses a guest, an administrator and two subscribers. It watches a new client appear in the studio’s open project dialog, confirms a second subscriber sees an empty registration list, switches files on a phone-sized screen and verifies downloaded file bytes, client isolation, retries after lost upload and sharing responses, blocked browser storage, message drafts typed during a save, approval history after reload and access after archiving and restoring a project.

Editors can read the [workspace counts](sp/overview.ts) in the guide, the SpacePress admin dashboard or the `workspaceSummary` ability. The summary returns counts only.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix prompt

Adapt Proofroom for a photography studio. Keep the existing SpacePress project access checks, private bucket and one decision per proof. Add a shoot date and an optional crop note to each delivery. Keep account registration separate from access grants. Run the existing browser flow and extend it to verify that crop notes are visible only to the project client and studio staff.
