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

async function share(page, title, filename, content) {
  await button(page, "Share proof").click();
  await page.getByLabel("File title").fill(title);
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: filename, mimeType: "image/png", buffer: content });
  await button(page, "Share file").click();
  await header(page, title);
}

export async function flow({ page, guest, member, other, memberId, shot }) {
  await guest.getByRole("link", { name: "Sign in", exact: true }).waitFor();
  const response = await guest.request.get("/wp-json/spacepress/v1/actions/directory");
  assert.ok([401, 403].includes(response.status()), "Guests must not read the client directory");

  await button(member, "Request access").click();
  await header(member, "Access requested");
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
  await share(page, "Awning v1", "awning.png", bytes);
  const proofId = Number(new URL(page.url()).searchParams.get("proof"));
  const fileId = await page
    .getByRole("img", { name: "Awning v1" })
    .evaluate((image) => Number(decodeURIComponent(image.src).match(/proofs\/(\d+)\/download/)[1]));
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
  await member.getByLabel("Message", { exact: true }).fill("Please keep the brass trim.");
  await button(member, "Send message").click();
  await member.getByText("Please keep the brass trim.").waitFor();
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

  await share(page, "Awning v2", "final.png", bytes);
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
