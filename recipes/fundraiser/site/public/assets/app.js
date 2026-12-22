/* Maple Street Mural: totals, the painted wall, supporters and the pledge form.
   sp/replies.ts stores the pledges. */
(function () {
  "use strict";

  const GOAL = 24000;
  const BLOCK = 50; // dollars per block, so the goal is 480 blocks
  const BASE_RAISED = 16450; // pledged before this page opened, including the names below
  const SEED = [
    { name: "Rosa & the workshop kids", amount: 250, note: "Can't wait to paint it." },
    { name: "Delgado Family", amount: 1000, note: "For Abuelo's store." },
    { name: "Priya N.", amount: 50, note: "I take the 12 every day." },
    { name: "The Corner Cafe", amount: 500, note: "Coffee's on us during painting." },
    { name: "Marcus from 4th St", amount: 25, note: "" },
    { name: "Anonymous", amount: 150, note: "Glad to see this wall painted." },
    { name: "Lena & Tom", amount: 75, note: "Married on this block in '04." },
    { name: "Riverside Cycling Club", amount: 200, note: "" },
    { name: "Mr. Okafor", amount: 40, note: "Retired teacher, proud neighbor." },
    { name: "Jess H.", amount: 100, note: "For the elders' panel." },
    { name: "Riverside Book Club", amount: 120, note: "" },
    { name: "Sam & Dev", amount: 50, note: "Our kids will paint a panel." },
  ];

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const setText = (selector, value) => $$(selector).forEach((node) => (node.textContent = value));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Founders' Day is the second Saturday in September. The campaign runs to the next one.
  function foundersDay(year) {
    const first = new Date(year, 8, 1).getDay();
    return new Date(year, 8, 1 + ((6 - first + 7) % 7) + 7, 23, 59, 59);
  }
  function showDeadline() {
    const now = new Date();
    const end = [foundersDay(now.getFullYear()), foundersDay(now.getFullYear() + 1)].find((day) => day > now);
    // Whole days from this morning, so a clock change can't move the count.
    setText("[data-days-left]", Math.round((end - now.setHours(0, 0, 0, 0)) / 86400000));
    setText("[data-end-date]", end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }));
  }
  showDeadline();
  setInterval(showDeadline, 60000);

  /* ---- totals and wall ---- */
  let confirmed = []; // pledges the organizers have shown, newest first
  let painted = 0;
  const wall = Mural.mount($("[data-mural]"));
  const view = $("#mural");
  const caption = $("[data-caption]");
  const captionText = caption.textContent;

  const total = () => BASE_RAISED + confirmed.reduce((sum, pledge) => sum + pledge.amount, 0);
  const percent = () => Math.min(100, Math.round((total() / GOAL) * 100));

  // Each pledge owns a run of blocks. The newest sits at the painted edge.
  function rows() {
    let top = total();
    const list = [...confirmed, ...SEED].map((pledge) => {
      const row = { ...pledge, to: Math.ceil(top / BLOCK), from: Math.floor((top - pledge.amount) / BLOCK) };
      top -= pledge.amount;
      return row;
    });
    list.push({ name: "Earlier pledges", amount: top, note: "", from: 0, to: Math.ceil(top / BLOCK) });
    return list;
  }

  function paintTo(target) {
    target = Math.min(target, wall.blocks);
    const from = painted;
    painted = target;
    const follow = (count) => {
      const at = wall.paint(count);
      view.scrollLeft = at * view.scrollWidth - view.clientWidth * 0.62;
    };
    if (still || from === target) return follow(target);
    const start = performance.now();
    const length = Math.min(2200, 500 + (target - from) * 5);
    (function step(time) {
      const t = Math.min(1, Math.max(0, (time - start) / length));
      follow(Math.round(from + (target - from) * (1 - (1 - t) ** 3)));
      if (t < 1 && painted === target) requestAnimationFrame(step);
    })(start);
  }

  function lightPledge(row, move) {
    const at = wall.light(row.from, Math.min(row.to, wall.blocks));
    caption.textContent = `${row.name}, ${money(row.amount)}${row.note ? `: ${row.note}` : ""}`;
    $$(".ledger button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.from === String(row.from) && button.dataset.name === row.name)));
    if (!move) return;
    view.scrollTo({ left: at * view.scrollWidth - view.clientWidth / 2, behavior: still ? "auto" : "smooth" });
    view.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  }
  function lightNone() {
    wall.light(0, 0);
    caption.textContent = captionText;
    $$(".ledger button").forEach((button) => button.setAttribute("aria-pressed", "false"));
  }

  view.addEventListener("click", (event) => {
    const block = wall.at(event);
    const row = block < 0 || block >= painted ? null : rows().find((entry) => block >= entry.from && block < entry.to);
    if (row) lightPledge(row, false);
    else lightNone();
  });

  function render() {
    const raised = total();
    setText("[data-raised-display]", money(raised));
    setText("[data-goal-display]", money(GOAL));
    if (raised >= GOAL) {
      setText("#hero-title", "The Maple Street mural is funded.");
      $("[data-need]").hidden = true;
    }
    wall.svg.setAttribute("aria-label", `Mural progress wall: ${percent()}% of the $24,000 goal painted`);
    paintTo(Math.floor(raised / BLOCK));
    $("[data-donor-wall]").replaceChildren(...rows().map((row) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.from = row.from;
      button.dataset.name = row.name;
      button.setAttribute("aria-pressed", "false");
      for (const [tag, text] of [["strong", row.name], ["span", row.note], ["b", money(row.amount)]]) {
        const node = document.createElement(tag);
        node.textContent = text;
        button.append(node);
      }
      button.addEventListener("click", () => lightPledge(row, true));
      item.append(button);
      return item;
    }));
    const url = encodeURIComponent(pageUrl());
    const text = encodeURIComponent(`We've reached ${percent()}% of the $24,000 goal for the Maple Street mural in Riverside:`);
    $('[data-share="twitter"]').href = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
    $('[data-share="facebook"]').href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    $('[data-share="email"]').href = `mailto:?subject=${encodeURIComponent("Maple Street Mural Fund")}&body=${text}%20${url}`;
  }

  render();
  fetch("/wp-json/spacepress/v1/actions/wall", { signal: AbortSignal.timeout(15000) })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .then(({ data }) => {
      confirmed = data;
      if (data.length) render();
      setText("[data-load-note]", "");
    })
    .catch(() => setText("[data-load-note]", "We couldn't load the newest pledges, so the list and total may be out of date."));

  /* ---- pledge form ---- */
  const modal = $("[data-modal]");
  const formView = $("[data-modal-form]");
  const doneView = $("[data-modal-success]");
  const form = $("[data-form]");
  const custom = $("[name=customAmount]");

  const amount = () => (custom.value ? Math.round(Number(custom.value)) : Number($("[name=amount]:checked")?.value ?? 0));
  function syncAmount() {
    const value = amount();
    const left = wall.blocks - painted;
    const blocks = Math.floor(value / BLOCK);
    setText("[data-submit-amount]", value > 0 ? money(value) : "");
    setText("[data-blocks-note]", value <= 0 || left <= 0 ? "" : blocks === 0 ? "Paints part of a block." : blocks >= left ? (left === 1 ? "Paints the last block." : `Paints all ${left} blocks left.`) : `Paints ${blocks} of the ${left} blocks left.`);
  }
  function openModal(preset) {
    formView.hidden = false;
    doneView.hidden = true;
    if (preset) {
      $(`[name=amount][value="${preset}"]`).checked = true;
      custom.value = "";
    }
    syncAmount();
    modal.showModal();
    modal.scrollTop = 0;
    $("#donor-name").focus({ preventScroll: true });
  }
  $$("[data-donate]").forEach((button) => button.addEventListener("click", () => openModal(button.dataset.amount)));
  $$("[data-modal-close]").forEach((button) => button.addEventListener("click", () => modal.close()));
  modal.addEventListener("click", (event) => event.target === modal && modal.close());

  $$("[name=amount]").forEach((radio) => radio.addEventListener("change", () => {
    custom.value = "";
    syncAmount();
  }));
  custom.addEventListener("input", () => {
    if (custom.value) $$("[name=amount]").forEach((radio) => (radio.checked = false));
    else $('[name=amount][value="50"]').checked = true;
    syncAmount();
  });

  function check(field, note, good) {
    note.hidden = good;
    field.setAttribute("aria-invalid", String(!good));
    return good;
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = $("#donor-name");
    const email = $("#donor-email");
    const results = [
      [custom, check(custom, $("[data-err-amount]"), amount() >= 1)],
      [name, check(name, $("[data-err-name]"), name.value.trim() !== "")],
      [email, check(email, $("[data-err-email]"), email.checkValidity())],
    ];
    const wrong = results.find(([, good]) => !good);
    if (wrong) return wrong[0].focus();

    const pledge = amount();
    const donor = name.value.trim();
    const saved = await saveReply(form, {
      name: donor,
      email: email.value,
      amount: pledge,
      note: $("[name=note]").value.trim(),
      anonymous: $("[name=anon]").checked,
    });
    if (!saved) return;
    setText("[data-success-title]", `Pledge saved, ${donor.split(/\s+/)[0]}.`);
    setText("[data-success-amount]", money(pledge));
    $("[data-done-blocks]").innerHTML = "<i></i>".repeat(Math.min(24, Math.max(1, Math.floor(pledge / BLOCK))));
    formView.hidden = true;
    doneView.hidden = false;
    form.reset();
    $("[data-success-title]").focus();
  });

  /* ---- share ---- */
  function pageUrl() { return location.href.split("#")[0]; }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl());
      setText("[data-copy-note]", "Link copied.");
    } catch {
      setText("[data-copy-note]", `Copy this link: ${pageUrl()}`);
    }
  }
  $("[data-copy-link]").addEventListener("click", copyLink);
  $("[data-share-after]").addEventListener("click", () => {
    modal.close();
    $("#share").scrollIntoView({ behavior: still ? "auto" : "smooth" });
    copyLink();
  });
})();
