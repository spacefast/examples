import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const header = (page, name) => page.getByRole("heading", { name, exact: true }).waitFor();

// Use the same signed-in browser for each action. Only status codes leave the page.
async function status(page, path, body) {
  return page.evaluate(
    async ({ path, body }) => {
      const nonce = JSON.parse(
        document.getElementById("wp-script-module-data-@spacepress/client").textContent,
      ).nonce;
      const response = await fetch("/wp-json/spacepress/v1/" + path, {
        method: body ? "POST" : "GET",
        headers: { "X-WP-Nonce": nonce.trim(), "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
      });
      return response.status;
    },
    { path, body },
  );
}

async function fillUpload(page, title, filename, content) {
  await button(page, "Share proof").click();
  await page.getByLabel("File title").fill(title);
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: filename, mimeType: "image/png", buffer: content });
}

export async function flow({ page, guest, member, other, memberId, shot }) {
  await guest.getByRole("link", { name: "Sign in", exact: true }).waitFor();
  const response = await guest.request.get("/wp-json/spacepress/v1/actions/directory");
  assert.ok([401, 403].includes(response.status()), "Guests must not read the client directory");

  // Keep the dialog open while the subscriber registers in another session.
  await button(page, "New project").click();
  await page.getByText("Their name will appear here.", { exact: false }).waitFor();
  await button(member, "Request access").click();
  await header(member, "Access requested");
  await page.getByRole("dialog").getByRole("combobox").selectOption(String(memberId), { timeout: 45000 });
  await page.getByLabel("Project title").fill("Harbor kiosk");
  await shot(page, "registration");
  await button(page, "Close dialog").click();

  // The same Live descriptor must return only the viewer's own registration.
  async function registrations(viewer) {
    return viewer.evaluate(async () => {
      const session = JSON.parse(document.getElementById("wp-script-module-data-@spacepress/client").textContent);
      const reply = await fetch("/wp-json/spacepress/v1/_live", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-WP-Nonce": session.nonce },
        body: JSON.stringify({ queries: [{ kind: "clients", op: "list", args: {} }] }),
      });
      const { data } = await reply.json();
      return data.results[0].data.map((client) => client.account);
    });
  }
  assert.equal(await status(member, "actions/registerClient", {}), 200);
  assert.deepEqual(await registrations(member), [memberId]);
  assert.deepEqual(await registrations(other), []);
  assert.equal(await status(page, "rooms", { account: memberId, title: "Not an action" }), 405);
  await button(page, "Create sample project").click();
  await header(page, "Cold brew cans");
  const art = page.getByRole("img", { name: "Cold brew cans" });
  await art.evaluate((image) => image.decode());
  await page.setViewportSize({ width: 1366, height: 920 });
  await shot(page, "desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, "mobile");
  await page.getByRole("combobox", { name: "Project files" }).selectOption({ index: 1 });
  await header(page, "Roast labels");
  await page.getByText("Please increase the roast date size.").waitFor();
  await page.setViewportSize({ width: 1366, height: 920 });
  const sampleRoom = Number(new URL(page.url()).searchParams.get("project"));
  await button(page, "Projects").click();
  await page.getByRole("menuitem", { name: "New project" }).click();
  await page.getByLabel("Project title").fill("Harbor kiosk");
  await page.getByRole("dialog").getByRole("combobox").selectOption(String(memberId));
  await button(page, "Create project").click();
  await header(page, "Harbor kiosk");
  const bytes = Buffer.from(
    await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      context.fillStyle = "#14553b";
      context.fillRect(0, 0, canvas.width, canvas.height);
      return canvas.toDataURL().split(",")[1];
    }),
    "base64",
  );
  const roomId = Number(new URL(page.url()).searchParams.get("project"));
  // Lose the upload reply after the server stored the bytes. A manual retry
  // must return the original file, even if the room was archived meanwhile.
  const stored = Promise.withResolvers();
  await page.route("**/files/proofs/upload?*", async (route) => {
    const reply = await route.fetch();
    stored.resolve((await reply.json()).data.id);
    await route.abort();
  }, { times: 1 });
  await fillUpload(page, "Awning v1", "awning.png", bytes);
  await button(page, "Share file").click();
  await page.getByRole("alert").waitFor();
  assert.equal(await status(page, "actions/setArchive", { roomId, archived: true }), 200);
  await button(page, "Share file").click();
  await page.getByText(/Restore it before sharing/).waitFor();
  await page.reload();
  await page.getByText("Private upload · Awning v1").waitFor();
  const post = { roomId, fileId: await stored.promise };
  assert.equal(await status(other, "actions/publishProof", post), 403);
  assert.equal(await status(page, "actions/prepareProof", { ...post, roomId: sampleRoom, title: "Test" }), 409);
  assert.equal(await status(page, "actions/publishProof", { ...post, roomId: sampleRoom }), 404);
  assert.equal(await status(page, "actions/sampleProject", {
    cover: post.fileId, mark: post.fileId, label: post.fileId,
  }), 409);
  const pending = "actions/pendingProofs?" + new URLSearchParams({ input: JSON.stringify({ roomId, receipt: post.fileId }) });
  assert.equal(await status(member, pending), 403);
  await button(page, "Restore project").click();
  await button(page.getByRole("dialog"), "Restore project").click();
  await button(page, "Resume sharing").waitFor();
  await member.reload();
  await header(member, "No proofs yet");
  await button(page, "Resume sharing").click();
  await page.getByText(/This will reuse the uploaded file/).waitFor();
  await shot(page, "retry");
  // Lose the publish reply too. Replaying the same receipt returns the
  // original delivery, and the proof is listed exactly once.
  await page.route("**/wp-abilities/v1/abilities/client-portal/publish-proof/run", async (route) => {
    await route.fetch();
    await route.abort();
  }, { times: 1 });
  await button(page, "Share file").click();
  await page.getByRole("alert").waitFor();
  await button(page, "Share file").click();
  await header(page, "Awning v1");
  assert.equal(await page.getByRole("navigation", { name: "Project files" }).getByRole("button").count(), 1);
  assert.equal(await button(page, "Resume sharing").count(), 0);
  const proofId = Number(new URL(page.url()).searchParams.get("proof"));
  const fileId = await page
    .getByRole("img", { name: "Awning v1" })
    .evaluate((image) => Number(decodeURIComponent(image.src).match(/proofs\/(\d+)\/download/)[1]));
  assert.equal(fileId, post.fileId);
  const read = "actions/readProof?" + new URLSearchParams({ input: JSON.stringify({ deliveryId: proofId }) });
  const approve = { deliveryId: proofId, message: "", kind: "approved", requestId: randomUUID() };
  assert.equal(await status(other, read), 404, "Another client cannot get a download link");
  assert.equal(await status(other, "actions/postFeedback", approve), 404);
  assert.equal(
    await status(page, "actions/postFeedback", approve),
    403,
    "Staff cannot sign off on their own work",
  );
  assert.ok([403, 404].includes(await status(other, "files/proofs/" + fileId)));
  await other.reload();
  await header(other, "Join a project");

  await member.reload();
  await header(member, "Awning v1");
  const download = member.waitForEvent("download");
  await button(member, "Download file").click();
  assert.deepEqual(await readFile(await (await download).path()), bytes);
  const message = member.getByLabel("Message", { exact: true });
  const reply = Promise.withResolvers();
  await member.route("**/wp-abilities/v1/abilities/client-portal/post-feedback/run", async (route) => {
    await reply.promise;
    await route.continue();
  }, { times: 1 });
  await message.fill("Please keep the brass trim.");
  const sending = member.waitForRequest("**/wp-abilities/v1/abilities/client-portal/post-feedback/run");
  await button(member, "Send message").click();
  await sending;
  await message.fill("Another thought…");
  reply.resolve();
  await member.getByText("Please keep the brass trim.").waitFor();
  assert.equal(await message.inputValue(), "Another thought…");
  const followup = { ...approve, kind: "comment", message: "We can install on Friday." };
  assert.equal(await status(member, "actions/postFeedback", followup), 200);
  assert.equal(await status(member, "actions/postFeedback", followup), 200);
  await button(member, "Request changes").click();
  await member.getByLabel("What should change?").fill("Make the lettering larger.");
  await button(member, "Send request").click();
  await member.getByText("Make the lettering larger.").waitFor();
  assert.equal(
    await status(member, "actions/postFeedback", approve),
    409,
    "A past decision cannot be overwritten",
  );
  await page.reload();
  await page.getByText("Please keep the brass trim.").waitFor();
  assert.equal(await page.getByText(followup.message).count(), 1, "Retries must not duplicate messages");
  await page.getByText("Make the lettering larger.").waitFor();

  await page.addInitScript(() => Object.defineProperty(window, "sessionStorage", {
    get() { throw new DOMException("Storage blocked", "SecurityError"); },
  }));
  await page.reload();
  await header(page, "Awning v1");
  await fillUpload(page, "Awning v2", "final.png", bytes);
  await button(page, "Share file").click();
  await header(page, "Awning v2");
  await member.goto(page.url());
  await header(member, "Awning v2");
  await button(member, "Approve").click();
  await button(member, "Confirm approval").click();
  await member.getByRole("article").getByText("Approved").waitFor();
  await page.reload();
  await page.getByRole("article").getByText("Approved").waitFor();
  await button(page, "Archive project").click();
  await button(page.getByRole("dialog"), "Archive project").click();
  await button(page, "Restore project").waitFor();
  assert.equal(await status(member, read), 404, "Archiving stops new signatures");
  await member.reload();
  await header(member, "Access requested");
  await button(page, "Restore project").click();
  await button(page.getByRole("dialog"), "Restore project").click();
  await button(page, "Archive project").waitFor();
  await member.reload();
  await header(member, "Awning v2");
  await member.getByRole("article").getByText("Approved").waitFor();
}
