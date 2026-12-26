import assert from "node:assert/strict";

export async function savings(page) {
  const target = page.getByLabel("Target amount");
  const start = page.getByLabel("Starting balance");
  const year = page.getByRole("combobox", { name: "Year" });
  const monthly = page.getByRole("slider", { name: "Monthly savings" });
  const copy = page.locator("#copyBtn");
  const manual = page.getByLabel("Plan text to copy");
  const thisYear = await page.evaluate(() => new Date().getFullYear());

  // A fresh plan defaults to the current month three years ahead.
  await year.selectOption(String(thisYear + 1));
  await page.getByRole("radio", { name: /0%/ }).check();
  await target.fill("1200.50");
  await start.fill("0.50");
  assert.equal(await monthly.inputValue(), "100");
  assert.match(await page.locator("#sentence").innerText(), /\$1,200\.50/);
  await monthly.press("ArrowDown");
  assert.equal(await monthly.inputValue(), "99");
  assert.match(await page.locator("#detail").innerText(), /1 month later/);
  await page.reload();
  assert.equal(await monthly.inputValue(), "99");
  await page.getByRole("button", { name: "Back to $100 per month" }).click();

  // An embedded preview may deny clipboard access. The fallback must stay accurate.
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await copy.click();
  await manual.waitFor({ state: "visible" });
  const plan = await manual.inputValue();
  assert.match(plan, /Target: \$1,200\.50 by/);
  assert.match(plan, /Starting balance: \$0\.50/);
  assert.match(plan, /Monthly deposit: \$100\n/);

  await target.fill("");
  assert.equal(await manual.isVisible(), false);
  assert.equal(await copy.isDisabled(), true);
  await target.fill("1200");
  await year.selectOption(String(thisYear));
  assert.equal(await year.getAttribute("aria-invalid"), "true");
  assert.equal(await copy.isDisabled(), true);
  await page.reload();
  assert.equal(await year.inputValue(), String(thisYear));
  assert.equal(await copy.isDisabled(), true);
  await year.selectOption(String(thisYear + 1));
  assert.equal(await copy.isEnabled(), true);
  await page.getByRole("button", { name: "Reset" }).click();
  assert.equal(await monthly.inputValue(), "416");
}
