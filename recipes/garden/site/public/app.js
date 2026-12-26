/* Maple Street Community Garden: bed plan, waitlist form, dates, menu and photo viewer. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  /* ---- menu on small screens ---- */
  const toggle = $("navToggle");
  const nav = $("primaryNav");
  function setNav(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  }
  toggle.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  nav.addEventListener("click", (event) => event.target.closest("a") && setNav(false));
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !nav.classList.contains("open")) return;
    setNav(false);
    toggle.focus();
  });

  /* ---- bed plan ---- */
  const planBeds = $("planBeds");
  const planNews = $("planNews");
  const crops = ["lettuce", "beet", "tomato", "carrot", "squash"];
  let chosen = null;

  const sizeText = (bed) => `${BED_SIZES[bed.size].label}, ${BED_SIZES[bed.size].feet}`;
  const statusText = (bed) => {
    const price = `$${BED_SIZES[bed.size].price}/year`;
    if (bed.state === "open") return `Open now, ${price}`;
    if (bed.state === "seasonal") return `Opens in March, ${price}`;
    return "Taken for this season";
  };

  function drawPlan() {
    planBeds.querySelectorAll(".bed").forEach((node) => node.remove());
    for (const bed of BEDS) {
      const { long } = BED_SIZES[bed.size];
      const free = bed.state !== "taken";
      const node = document.createElement(free ? "button" : "div");
      node.className = `bed bed--${bed.state}${bed.size === "accessible" ? " bed--accessible" : ""}`;
      node.dataset.bed = bed.number;
      node.style.cssText = `--at:${bed.at};--row:${bed.row};--long:${long}`;
      if (free) {
        node.type = "button";
        node.setAttribute("aria-pressed", String(chosen === bed));
        node.setAttribute("aria-label", `Bed ${bed.number} (${sizeText(bed)}). ${statusText(bed)}.${bed.asked ? " Already requested by someone." : ""}`);
        node.classList.toggle("bed--asked", bed.asked);
        node.innerHTML = `<b>${bed.number}</b>`;
      } else {
        const crop = crops[(bed.number * 7 + bed.row) % crops.length];
        node.setAttribute("aria-hidden", "true");
        node.innerHTML = `<svg><use href="#crop-${crop}"/></svg>`.repeat(long * 2);
      }
      planBeds.append(node);
    }
    for (const count of document.querySelectorAll("[data-count]")) {
      count.textContent = BEDS.filter((bed) => bed.state === count.dataset.count).length;
    }
    $("askedKey").hidden = !BEDS.some((bed) => bed.asked && bed.state !== "taken");
  }

  function choose(bed) {
    chosen = bed;
    for (const node of planBeds.querySelectorAll("button.bed")) {
      node.setAttribute("aria-pressed", String(bed !== null && Number(node.dataset.bed) === bed.number));
    }
    $("formTitle").textContent = bed ? `Bed ${bed.number}` : "Join the plot waitlist";
    $("formSub").textContent = bed
      ? `${sizeText(bed)}. ${statusText(bed)}.`
      : "We’ll consider you for the next available bed.";
    $("joinButton").textContent = bed ? `Request bed ${bed.number}` : "Join the plot waitlist";
    $("clearBed").hidden = !bed;
    $("sizeField").hidden = Boolean(bed);
  }

  planBeds.addEventListener("click", (event) => {
    const node = event.target.closest("[data-bed]");
    if (!node || $("joinButton").disabled) return;
    const bed = BEDS[Number(node.dataset.bed) - 1];
    planNews.textContent = `Bed ${bed.number} (${sizeText(bed)}). ${statusText(bed)}.${bed.asked ? " Already requested by someone, so you would be next in line." : ""}`;
    if (bed.state === "taken") return;
    showForm();
    choose(chosen === bed ? null : bed);
    if (!chosen) planNews.textContent = "";
    // On a phone the form is below the plan, so offer the way down.
    else if (matchMedia("(max-width: 899px)").matches) {
      const jump = document.createElement("button");
      jump.type = "button";
      jump.className = "btn";
      jump.textContent = `Request bed ${bed.number}`;
      jump.addEventListener("click", () => {
        $("join").scrollIntoView();
        $("wl-name").focus({ preventScroll: true });
      });
      planNews.append(jump);
    }
  });
  $("clearBed").addEventListener("click", () => {
    choose(null);
    planNews.textContent = "";
    $("wl-size").focus();
  });

  async function loadPlan() {
    $("plan").hidden = true;
    $("legend").hidden = true;
    $("retryPlan").hidden = true;
    planNews.textContent = "Checking availability…";
    try {
      const response = await fetch("/wp-json/spacepress/v1/actions/bedChanges", {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error("Plan unavailable");
      const { data } = await response.json();
      if (data.length !== BEDS.length) throw new Error("Incomplete plan");
      for (const change of data) {
        const bed = BEDS[change.number - 1];
        bed.state = change.state;
        bed.asked = change.asked;
      }
      drawPlan();
      $("plan").hidden = false;
      $("legend").hidden = false;
      planNews.textContent = "";
    } catch {
      planNews.textContent = "We couldn’t check the beds. You can still join the waitlist.";
      $("retryPlan").hidden = false;
    }
  }
  $("retryPlan").addEventListener("click", loadPlan);
  loadPlan();

  /* ---- waitlist form ---- */
  const form = $("waitlistForm");
  const success = $("formSuccess");
  const KEY = "mscg_waitlist_saved";

  function setError(field, message) {
    let note = field.parentNode.querySelector(".field-error");
    if (!message) {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
      note?.remove();
      return;
    }
    if (!note) {
      note = document.createElement("p");
      note.className = "field-error";
      note.id = `${field.id}-error`;
      field.parentNode.append(note);
    }
    note.textContent = message;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", note.id);
  }

  function showForm() {
    form.hidden = false;
    success.hidden = true;
  }
  function showSuccess(record) {
    const first = record.name.split(" ")[0];
    $("successTitle").textContent = record.bed ? "Bed request saved" : "You're on the plot waitlist";
    $("successMsg").textContent = record.bed
      ? `${first}, you asked for bed ${record.bed}. Rosa reviews requests in order.`
      : `${first}, your spot is saved. Rosa reviews requests in order.`;
    form.hidden = true;
    success.hidden = false;
  }

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved?.name) showSuccess(saved);
  } catch { /* storage is off */ }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { name, email, street, size, note } = form.elements;
    setError(name, name.value.trim() ? "" : "Enter your name.");
    setError(email, !email.value.trim() ? "Enter an email address." : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Enter a valid email address.");
    const wrong = form.querySelector('[aria-invalid="true"]');
    if (wrong) return wrong.focus();

    const bed = chosen;
    const answers = {
      name: name.value,
      email: email.value.trim(),
      street: street.value,
      size: bed ? bed.size : size.value,
      note: note.value,
    };
    if (bed) answers.bed = bed.number;
    $("clearBed").disabled = true;
    const saved = await saveReply(form, answers);
    $("clearBed").disabled = false;
    if (!saved) {
      // Only a rejection rules out a saved request. After a lost response,
      // keep the same bed and submission ID even if the organizer closed it.
      if (bed && form.querySelector('[data-save-error="bed_taken"]')) {
        choose(null);
        loadPlan();
      }
      return;
    }

    const record = { name: name.value.trim(), bed: bed?.number, when: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(record)); } catch { /* storage is off */ }
    form.reset();
    choose(null);
    if (bed) loadPlan();
    showSuccess(record);
    $("successTitle").focus();
  });

  $("resetForm").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch { /* storage is off */ }
    showForm();
    $("wl-name").focus();
  });

  /* ---- dates: every event falls on a numbered Saturday ---- */
  const saturday = (year, month, nth) => {
    const first = new Date(year, month - 1, 1).getDay();
    return new Date(year, month - 1, 1 + ((6 - first + 7) % 7) + (nth - 1) * 7);
  };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  function nextDate(rule) {
    const months = rule === "workday" ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : rule === "potluck" ? [6, 7, 8] : [Number(rule.split(",")[0])];
    const nth = Number(rule.split(",")[1] ?? 2);
    return [today.getFullYear(), today.getFullYear() + 1]
      .flatMap((year) => months.map((month) => saturday(year, month, nth)))
      .find((date) => date >= today);
  }
  const list = $("dateList");
  [...list.children]
    .map((item) => ({ item, date: nextDate(item.dataset.rule) }))
    .sort((a, b) => a.date - b.date)
    .forEach(({ item, date }) => {
      const label = item.querySelector(".date");
      const usual = label.textContent;
      const time = document.createElement("time");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      time.dateTime = `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
      time.textContent = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const small = document.createElement("small");
      small.textContent = item.dataset.rule.length > 4 ? usual : "Saturday";
      label.replaceChildren(time, small);
      list.append(item);
    });

  /* ---- photo viewer ---- */
  const photos = [...document.querySelectorAll("#photos button")];
  const box = $("lightbox");
  let current = 0;
  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const image = photos[current].querySelector("img");
    $("lbImg").src = image.src.replace(/w=\d+/, "w=1600");
    $("lbImg").alt = image.alt;
    $("lbCap").textContent = photos[current].dataset.cap;
  }
  photos.forEach((button, index) => button.addEventListener("click", () => {
    showPhoto(index);
    box.showModal();
  }));
  $("lbPrev").addEventListener("click", () => showPhoto(current - 1));
  $("lbNext").addEventListener("click", () => showPhoto(current + 1));
  $("lbClose").addEventListener("click", () => box.close());
  box.addEventListener("click", (event) => event.target === box && box.close());
  box.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") showPhoto(current + 1);
    if (event.key === "ArrowLeft") showPhoto(current - 1);
  });
})();
