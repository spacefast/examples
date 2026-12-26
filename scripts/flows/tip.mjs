import assert from "node:assert/strict";

export async function tip(page) {
  const bill = page.getByLabel("Subtotal");
  const people = page.getByLabel("People", { exact: true });
  const copy = page.getByRole("button", { name: "Copy split" });
  const manual = page.getByLabel("Split text to copy");
  const amount = (id) => page.locator("#" + id).textContent();

  await bill.fill("-15");
  assert.equal(await bill.getAttribute("aria-invalid"), "true");
  assert.equal(await copy.isDisabled(), true);
  assert.equal(await page.locator("#tabs span").count(), 0);

  await bill.fill("10,50");
  await page.getByLabel("Tax", { exact: true }).fill("1.00");
  await page.getByRole("button", { name: "15%" }).click();
  assert.equal(await amount("tipAmount"), "$1.58");
  await page.getByLabel("Post-tax tip").check();
  assert.equal(await amount("plateTip"), "$1.73");
  assert.equal(await amount("total"), "$13.23");

  await bill.fill("10");
  await page.getByLabel("Tax", { exact: true }).fill("0");
  await page.getByLabel("Tip", { exact: true }).fill("0");
  await people.fill("3");
  assert.deepEqual(await page.locator("#tabs span").allTextContents(), ["$3.34", "$3.33", "$3.33"]);
  assert.equal(await amount("shareLabel"), "2 pay");
  assert.equal(await amount("each"), "$3.33");
  assert.equal(await amount("remainder"), "1 pays $3.34");

  // Exercise the manual copy path without touching the machine's clipboard.
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined }));
  try {
    await copy.click();
    await manual.waitFor({ state: "visible" });
    assert.match(await manual.inputValue(), /2 pay \$3\.33\n1 pays \$3\.34/);
    await page.getByRole("checkbox", { name: /Round up/ }).check();
    assert.equal(await manual.isVisible(), false);
    assert.equal(await amount("each"), "$4.00");
    assert.equal(await amount("cushion"), "+$2.00");
    await copy.click();
    await manual.waitFor({ state: "visible" });
    assert.match(await manual.inputValue(), /Rounded total: \$12\.00\nEach: \$4\.00/);

    await bill.fill("0");
    await people.fill("2");
    await copy.click();
    assert.equal(await amount("status"), "Enter the subtotal first");
    assert.equal(await manual.isVisible(), false);
    await page.getByLabel("Tax", { exact: true }).fill("10");
    assert.equal(await amount("each"), "$5.00");
    await copy.click();
    assert.match(await manual.inputValue(), /Total: \$10\.00\nEach: \$5\.00/);
    assert.equal(await manual.isVisible(), true);
  } finally {
    await page.evaluate(() => { delete navigator.clipboard; });
  }

  await page.getByRole("button", { name: "Clear bill" }).click();
  assert.equal(await bill.inputValue(), "");
  assert.equal(await bill.evaluate((field) => document.activeElement === field), true);
  assert.equal(await manual.isVisible(), false);
  await bill.fill("1,050");
  await people.press("ArrowUp");
  assert.equal(await people.inputValue(), "3");
  assert.equal(await amount("each"), "$413.00");

  await people.fill("20");
  const tabs = page.locator("#tabs");
  assert.equal(await tabs.locator("span").count(), 20);
  assert.equal(await tabs.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), true);
}
