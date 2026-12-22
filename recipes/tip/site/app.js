/* Even Split. The slip is the calculator: change any number in blue and the
 * rest is worked out again. All sums are in cents, so the shares always add up
 * to the total. */

const CURRENCY = "USD";
const LOCALE = "en-US";
const SAMPLE = { bill: 86.4, tax: 7.13, tip: 18, people: 4 };
const MOST_PEOPLE = 20;

const $ = (id) => document.getElementById(id);
const format = new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY });
const money = (cents) => format.format(cents / 100);
// "10,50" is ten fifty and "1,050" is one thousand fifty.
const number = (input) => {
  const text = input.value.replace(/[^\d.,]/g, "");
  const [, whole, cents] = text.match(/^(.*)[.,](\d{0,2})$/) ?? [];
  return parseFloat(cents === undefined ? text.replaceAll(",", "") : `${whole.replace(/[.,]/g, "")}.${cents}`) || 0;
};
// 15 × 19.9 is 298.49999999999994 in a browser. Drop that error before rounding a half cent.
const wholeCents = (n) => Math.round(Number(n.toPrecision(14)));
const crowd = (n) => `${n} ${n === 1 ? "person" : "people"}`;
let message;

function split() {
  const bill = wholeCents(number($("bill")) * 100);
  const tax = wholeCents(number($("tax")) * 100);
  const percent = Math.min(100, Math.max(0, parseFloat($("tip").value.replace(",", ".")) || 0));
  const people = Math.min(MOST_PEOPLE, Math.max(1, Math.round(number($("people")))));
  const postTax = document.querySelector('[name="base"]:checked').value === "post";
  const tip = wholeCents(((postTax ? bill + tax : bill) * percent) / 100);
  const total = bill + tax + tip;
  if ($("round").checked) {
    const each = Math.ceil(total / people / 100) * 100;
    return { bill, tax, percent, people, postTax, tip, total, each, extra: 0, cushion: each * people - total };
  }
  // Cents that don't divide evenly: that many people pay one cent more.
  const each = Math.floor(total / people);
  return { bill, tax, percent, people, postTax, tip, total, each, extra: total - each * people, cushion: 0 };
}

function render() {
  const s = split();
  for (const id of ["bill", "tax"]) $(id).style.width = `${Math.max(4, $(id).value.length) + 0.5}ch`;
  $("tipAmount").textContent = money(s.tip);
  $("total").textContent = money(s.total);
  $("each").textContent = money(s.each);
  $("each").style.fontSize = money(s.each).length > 7 ? `${30 / money(s.each).length}rem` : "";
  $("cushionRow").hidden = s.cushion === 0;
  $("cushion").textContent = `+${money(s.cushion)}`;
  $("fewer").disabled = s.people <= 1;
  $("more").disabled = s.people >= MOST_PEOPLE;
  for (const button of $("presets").children) button.setAttribute("aria-pressed", String(Number(button.dataset.tip) === s.percent));

  clearTimeout(message);
  $("status").textContent = s.extra ? `${crowd(s.extra)} ${s.extra === 1 ? "pays" : "pay"} ${money(s.each + 1)}` : "";

  const width = $("tabs").clientWidth / s.people;
  $("tabs").classList.toggle("tall", width < money(s.each).length * 12 + 6);
  $("tabs").classList.toggle("tiny", width < 24);
  $("tabs").replaceChildren(
    ...Array.from({ length: s.people }, (_, i) => {
      const tab = document.createElement("span");
      tab.textContent = money(s.each + (i < s.extra ? 1 : 0));
      const reach = Math.min(2.4, 14 / s.people);
      tab.style.setProperty("--turn", `${(((i * 7 + 3) % 5) - 2) * 0.5 * reach}deg`);
      return tab;
    }),
  );
}

function say(text) {
  $("status").textContent = text;
  clearTimeout(message);
  message = setTimeout(render, 2600);
}

function setPeople(n) {
  $("people").value = Math.min(MOST_PEOPLE, Math.max(1, n));
  render();
}

$("slip").addEventListener("input", render);
$("slip").addEventListener("submit", (event) => event.preventDefault());

// Tapping a number selects it, so typing replaces it.
for (const id of ["bill", "tax", "tip", "people"]) $(id).addEventListener("focus", () => $(id).select());
for (const id of ["bill", "tax"]) $(id).addEventListener("blur", () => ($(id).value = $(id).value && (split()[id] / 100).toFixed(2)));
$("tip").addEventListener("blur", () => {
  $("tip").value = String(split().percent);
  render();
});
$("people").addEventListener("blur", () => setPeople(split().people));
$("people").addEventListener("keydown", (event) => {
  const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  setPeople(split().people + step);
});
$("fewer").addEventListener("click", () => setPeople(split().people - 1));
$("more").addEventListener("click", () => setPeople(split().people + 1));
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
  $("copyText").hidden = true;
  $("bill").focus();
  say("Bill cleared");
});

$("copy").addEventListener("click", async () => {
  const s = split();
  if (s.total === 0) {
    $("bill").focus();
    say("Enter the subtotal first");
    return;
  }
  const text = [
    `Even Split (${crowd(s.people)})`,
    `Subtotal: ${money(s.bill)}`,
    `Tax: ${money(s.tax)}`,
    `Tip (${s.percent}%, ${s.postTax ? "post-tax" : "pre-tax"}): ${money(s.tip)}`,
    `Total: ${money(s.total)}`,
    `Each: ${money(s.each)}${s.cushion ? " (rounded up)" : ""}`,
    ...(s.extra ? [`${crowd(s.extra)} ${s.extra === 1 ? "pays" : "pay"} ${money(s.each + 1)}`] : []),
  ].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    $("copyText").hidden = true;
    say(`${money(s.each)} each, split copied`);
  } catch {
    $("copyText").value = text;
    $("copyText").hidden = false;
    $("copyText").select();
    say("Copy the text below");
  }
});

fill(SAMPLE);
new ResizeObserver(render).observe($("slip"));
