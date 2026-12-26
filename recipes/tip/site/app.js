/* Even Split. The bill stays in this tab. Amounts are cents, tip rates are
 * hundredths of a percent. Round the tip once before splitting the receipt. */

const SAMPLE = { bill: 86.4, tax: 7.13, tip: 18, people: 4 };
const MOST_PEOPLE = 20;
const $ = (id) => document.getElementById(id);
const format = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents) => format.format(cents / 100);
const crowd = (n) => `${n} ${n === 1 ? "person" : "people"}`;
const pay = (n) => `${n} ${n === 1 ? "pays" : "pay"}`;
const share = (n, cents) => `${pay(n)} ${money(cents)}`;

// "10,50" means ten fifty and "1,050" means one thousand fifty. Reject
// malformed amounts instead of silently turning "-5" or "1x5" into a bill.
function hundredths(value, grouped = false) {
  let text = value.trim();
  if (!text) return 0;
  if (grouped && /^\d{1,3}(,\d{3})+(\.\d{0,2})?$/.test(text)) text = text.replaceAll(",", "");
  if (!/^(?:\d{1,7}([.,]\d{0,2})?|[.,]\d{1,2})$/.test(text)) return null;
  const [whole, fraction = ""] = text.split(/[.,]/);
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

function split() {
  const bill = hundredths($("bill").value, true);
  const tax = hundredths($("tax").value, true);
  const rate = hundredths($("tip").value);
  const people = Number($("people").value);
  if (bill === null) return { field: "bill", error: "Enter a subtotal from $0 to $9,999,999.99." };
  if (tax === null) return { field: "tax", error: "Enter tax from $0 to $9,999,999.99." };
  if (rate === null || rate > 10000) return { field: "tip", error: "Enter a tip from 0 to 100%, with up to two decimals." };
  if (!/^\d+$/.test($("people").value) || people < 1 || people > MOST_PEOPLE) {
    return { field: "people", error: `Enter a whole number from 1 to ${MOST_PEOPLE} people.` };
  }
  const postTax = $("slip").elements.base.value === "post";
  const base = postTax ? bill + tax : bill;
  const tip = Math.round(base * rate / 10000);
  const total = bill + tax + tip;
  const round = $("round").checked;
  const each = round ? Math.ceil(total / (people * 100)) * 100 : Math.floor(total / people);
  const extra = round ? 0 : total % people;
  const cushion = round ? each * people - total : 0;
  return { bill, tax, percent: rate / 100, people, postTax, base, tip, total, each, extra, cushion };
}

function drawTabs(s) {
  const tabs = $("tabs");
  if (s.error) return tabs.replaceChildren();
  const width = $("slip").clientWidth / s.people;
  const longest = money(s.each + (s.extra ? 1 : 0)).length;
  tabs.classList.toggle("tall", width < longest * 12 + 6);
  tabs.classList.toggle("tiny", width < 24);
  tabs.replaceChildren(
    ...Array.from({ length: s.people }, (_, i) => {
      const tab = document.createElement("span");
      tab.textContent = money(s.each + (i < s.extra ? 1 : 0));
      const reach = Math.min(2.4, 14 / s.people);
      tab.style.setProperty("--turn", `${(((i * 7 + 3) % 5) - 2) * 0.5 * reach}deg`);
      return tab;
    }),
  );
}

let current;
function render() {
  const s = split();
  current = s;
  $("copyText").hidden = true;
  $("copyText").value = "";
  $("status").textContent = "";
  $("error").hidden = !s.error;
  $("error").textContent = s.error || "";
  for (const id of ["bill", "tax", "tip", "people"]) {
    $(id).setAttribute("aria-invalid", String(id === s.field));
  }
  $("copy").disabled = !!s.error;
  $("fewer").disabled = Number($("people").value) <= 1;
  $("more").disabled = Number($("people").value) >= MOST_PEOPLE;
  const rate = hundredths($("tip").value);
  for (const button of $("presets").children) {
    button.setAttribute("aria-pressed", String(rate === Number(button.dataset.tip) * 100));
  }
  $("tipAmount").textContent = s.error ? "—" : money(s.tip);
  $("plateTip").textContent = $("tipAmount").textContent;
  $("tipFormula").textContent = s.error ? "" : `${s.percent}% of ${money(s.base)}`;
  $("tipNote").textContent = $("slip").elements.base.value === "post"
    ? "Your tip uses the subtotal plus sales tax."
    : "Your tip uses the subtotal before sales tax.";
  $("total").textContent = s.error ? "—" : money(s.total);
  $("cushionRow").hidden = !s.cushion;
  $("cushion").textContent = s.cushion ? `+${money(s.cushion)}` : "";
  $("shareLabel").textContent = s.extra ? pay(s.people - s.extra) : "Each";
  $("each").textContent = s.error ? "—" : money(s.each);
  $("each").style.setProperty("--digits", $("each").textContent.length);
  $("remainder").hidden = !s.extra;
  $("remainder").textContent = s.extra ? share(s.extra, s.each + 1) : "";
  drawTabs(s);
}

function setPeople(n) {
  $("people").value = Math.min(MOST_PEOPLE, Math.max(1, n));
  render();
}

$("slip").addEventListener("input", render);
$("slip").addEventListener("submit", (event) => event.preventDefault());
for (const id of ["bill", "tax", "tip", "people"]) $(id).addEventListener("focus", () => $(id).select());
for (const id of ["bill", "tax"]) {
  $(id).addEventListener("blur", () => {
    const cents = hundredths($(id).value, true);
    if ($(id).value && cents !== null) $(id).value = (cents / 100).toFixed(2);
  });
}
function stepPeople(step) {
  const n = Number($("people").value);
  setPeople(Number.isInteger(n) ? n + step : 1);
}
$("people").addEventListener("keydown", (event) => {
  const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  stepPeople(step);
});
$("fewer").addEventListener("click", () => stepPeople(-1));
$("more").addEventListener("click", () => stepPeople(1));
$("presets").addEventListener("click", (event) => {
  const button = event.target.closest("[data-tip]");
  if (!button) return;
  $("tip").value = button.dataset.tip;
  render();
});

function fill({ bill, tax, tip, people }) {
  $("slip").reset();
  $("bill").value = bill ? bill.toFixed(2) : "";
  $("tax").value = tax ? tax.toFixed(2) : "";
  $("tip").value = tip;
  setPeople(people);
}

$("clear").addEventListener("click", () => {
  fill({ tip: SAMPLE.tip, people: 2 });
  $("bill").focus();
  $("status").textContent = "Bill cleared";
});

$("copy").addEventListener("click", async () => {
  const s = current;
  if (!s.total) {
    $("bill").focus();
    $("status").textContent = "Enter the subtotal first";
    return;
  }
  const text = [
    `Even Split (${crowd(s.people)})`,
    `Subtotal: ${money(s.bill)}`,
    `Tax: ${money(s.tax)}`,
    `Tip (${s.percent}%, ${s.postTax ? "post-tax" : "pre-tax"}): ${money(s.tip)}`,
    `Total: ${money(s.total)}`,
    ...(s.cushion ? [`Rounding extra: ${money(s.cushion)}`, `Rounded total: ${money(s.total + s.cushion)}`] : []),
    ...(s.extra ? [share(s.people - s.extra, s.each), share(s.extra, s.each + 1)] : [`Each: ${money(s.each)}`]),
  ].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    if (s !== current) return;
    $("copyText").hidden = true;
    $("status").textContent = "Split copied";
  } catch {
    if (s !== current) return;
    $("copyText").value = text;
    $("copyText").hidden = false;
    $("copyText").select();
    $("status").textContent = "Copy the text below";
  }
});

fill(SAMPLE);
new ResizeObserver(() => drawTabs(current)).observe($("slip"));
