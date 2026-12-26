# Proofroom

A design studio can send an image or PDF to one client, discuss the file and collect a decision. A revision gets a new file, discussion and decision. The original review stays on record.

## Run locally

Use Node.js 24 or newer and pnpm. From this directory run

```sh
pnpm install --frozen-lockfile
pnpm typecheck
node tests/dev.mjs
```

Wait for **Proofroom private storage ready**. Studio’s local PHP server ignores Apache access rules, so an ordinary `sf dev` may refuse private uploads. This launcher runs CLI 0.19.0 in a project-specific directory under `~/.spacefast/proofroom-local`. It copies [a local WordPress plugin](tests/private-storage.php) into the development site to select a private directory beside the WordPress root via `sp_private_dir`. The plugin is only for local Studio. On Spacefast the host configures private storage.

Open the local app as a WordPress administrator or editor. **Create sample project** uploads three original images to the private bucket and creates an internal Rill Coffee project. Click a file to read its discussion. You can archive the sample, then restore it from Projects. No client can see the sample.

## Review a real delivery

1. Give the client a separate subscriber account in the same Space. Ask them to sign in and choose **Request access**. Verify the account number with the client through a trusted channel. Display names alone can be ambiguous.
2. As an editor, refresh the workspace and choose **New project** from Projects. Select the verified account, name the project and choose **Share proof**. Upload one PNG, JPEG, WebP or PDF up to 8 MiB. Images have an inline preview. Download PDFs for review.
3. Share the project page URL, which contains only project and proof IDs. No email is sent. The client can leave messages, approve the file or explain a change request. Use the refresh button to check for replies.
4. Share a new proof for a revision. Each file accepts one client decision. Archive a finished project to prevent further client access and comments. Restoring it gives the same client access again.

## Permissions and limits

Each Space is one studio. All editors and administrators can manage all projects. The client of a project is a single account and cannot be changed after creation. Starting a new project for a different client keeps previous conversations private.

SpacePress tables deny direct reads and writes. The actions in [sp/data.ts](sp/data.ts) check the signed-in user and project on the server. A unique key prevents simultaneous reviews from recording two decisions for one proof. Only staff can upload, and only the uploader can attach that upload to a project. The bucket refuses direct client reads. After verifying project access, the server can issue a signed download URL for five minutes. Anyone holding that URL can use it until expiry, even after archiving. Share the project page instead.

The workspace shows up to 100 recent projects, registered clients, files per project and messages per file. Uploading and sharing are separate operations. If sharing fails, the upload remains private. Archive retains records and files. Approvals record a design decision and do not provide legal signatures or payment processing.

## Verify the workflow

From the repository root, install the browser harness and run it against a disposable local WordPress site

```sh
pnpm --dir scripts/apps install --frozen-lockfile
pnpm --dir scripts/apps exec playwright install chromium
node scripts/apps/run.mjs client-portal
```

The test uses a guest, an administrator and two subscribers. It switches files on a phone-sized screen and verifies downloaded file bytes, client isolation, message retries, revision and approval history after reload, and access after archiving and restoring a project.

Edit the [public workspace guide](sp/app/guide/page.md) in Gutenberg when you change the workflow.

## Remix prompt

Adapt Proofroom for a photography studio. Keep the existing SpacePress project access checks, private bucket and one decision per proof. Add a shoot date and an optional crop note to each delivery. Keep account registration separate from access grants. Run the existing browser flow and extend it to verify that crop notes are visible only to the project client and studio staff.
