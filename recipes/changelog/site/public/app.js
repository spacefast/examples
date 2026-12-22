/* Plank changelog: the ruler, filters, theme, links and the subscribe form. */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  // Storage can be blocked. Everything still works, it just isn't remembered.
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* See above. */ } };

  /* ---- Theme ---------------------------------------------------------- */
  const savedTheme = read("plank-theme");
  const theme = ["light", "dark"].includes(savedTheme) ? savedTheme
    : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const setTheme = (name) => {
    root.dataset.theme = name;
    $("themeToggle").setAttribute("aria-pressed", String(name === "dark"));
  };
  setTheme(theme);
  $("themeToggle").addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    write("plank-theme", root.dataset.theme);
  });

  /* ---- Releases ------------------------------------------------------- */
  const DAY = 86400000;
  const releases = [...document.querySelectorAll(".release")].map((node) => ({
    node,
    id: node.id,
    category: node.dataset.category,
    version: node.dataset.version,
    time: Date.parse(node.dataset.date),
    date: node.querySelector("time").textContent,
    title: node.querySelector("h2").textContent,
  }));
  const ago = (time) => {
    const days = Math.floor((Date.now() - time) / DAY);
    const say = (n, unit) => n + " " + unit + (n === 1 ? "" : "s") + " ago";
    if (days < 1) return "today";
    if (days < 14) return say(days, "day");
    if (days < 60) return say(Math.round(days / 7), "week");
    if (days < 365) return say(Math.round(days / 30.4), "month");
    return say(Math.floor(days / 365), "year");
  };
  const showAges = () => releases.forEach((r) => (r.node.querySelector(".ago").textContent = ago(r.time)));
  showAges();
  setInterval(showAges, 60000);

  /* ---- The ruler ------------------------------------------------------
     Whole months, from the first release to the last. A mark's height follows
     the version number: major is tallest, then minor, then patch.          */
  const utc = (time, options) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(time);
  const first = new Date(Math.min(...releases.map((r) => r.time)));
  const last = new Date(Math.max(...releases.map((r) => r.time)));
  const from = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1);
  const to = Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + 1, 1);
  const at = (time) => (100 * (time - from)) / (to - from) + "%";
  const scale = $("scale");
  scale.style.setProperty("--days", (to - from) / DAY);
  scale.setAttribute("aria-label", "Release timeline, " + utc(from, { month: "long" }) + " to " + utc(last, { month: "long", year: "numeric" }));
  for (let m = first.getUTCMonth(), time = from; time < to; time = Date.UTC(first.getUTCFullYear(), ++m, 1)) {
    const month = document.createElement("span");
    month.className = "month";
    month.style.left = at(time);
    month.textContent = utc(time, { month: "long" });
    scale.append(month);
  }
  const size = (version) => {
    const [, minor, patch] = version.slice(1).split(".").map(Number);
    return patch ? 12 : minor ? 24 : 36;
  };
  [...releases].reverse().forEach((r) => {
    r.about = r.version + " (" + r.date + "): " + r.title;
    r.mark = document.createElement("a");
    r.mark.className = "mark";
    r.mark.href = "#" + r.id;
    r.mark.dataset.category = r.category;
    r.mark.style.left = at(r.time);
    r.mark.style.setProperty("--size", size(r.version) + "px");
    r.mark.setAttribute("aria-label", r.about);
    const label = document.createElement("span");
    label.textContent = r.version.slice(1).replace(/\.0$/, "");
    r.mark.append(label);
    r.mark.addEventListener("click", () => { if (r.node.hidden) chooseFilter("all", true); });
    for (const event of ["pointerenter", "focus"]) r.mark.addEventListener(event, () => ($("resultCount").textContent = r.about));
    for (const event of ["pointerleave", "blur"]) r.mark.addEventListener(event, showCount);
    scale.append(r.mark);
  });

  /* ---- Filters, kept in the address and remembered -------------------- */
  const filters = [...document.querySelectorAll("[data-filter]")];
  const known = filters.map((b) => b.dataset.filter);
  let filter = "all";

  function showCount() {
    const shown = releases.filter((r) => !r.node.hidden).length;
    $("resultCount").textContent = shown + " of " + releases.length + " releases shown";
  }
  function setFilter(value) {
    filter = value;
    releases.forEach((r) => {
      r.node.hidden = value !== "all" && r.category !== value;
      r.mark.classList.toggle("is-off", r.node.hidden);
    });
    filters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === value)));
    $("empty").hidden = releases.some((r) => !r.node.hidden);
    showCount();
    follow();
    write("plank-filter", value);
  }
  function chooseFilter(value, stay) {
    setFilter(value);
    const url = new URL(location.href);
    if (value === "all") url.searchParams.delete("filter");
    else url.searchParams.set("filter", value);
    url.hash = "";
    history.replaceState(null, "", url);
    if (stay) return;
    // Start at the first match when the reader is already down the page.
    const top = $("changelog").getBoundingClientRect().top - $("ruler").offsetHeight;
    if (top < 0) scrollBy({ top, behavior: "instant" });
  }
  filters.forEach((b) => b.addEventListener("click", () => chooseFilter(b.dataset.filter)));
  $("showAll").addEventListener("click", () => chooseFilter("all"));

  /* ---- Mark the release being read ------------------------------------ */
  let current;
  function follow() {
    const line = $("ruler").getBoundingClientRect().bottom + 80;
    const visible = releases.filter((r) => !r.node.hidden);
    const now = visible.filter((r) => r.node.getBoundingClientRect().top <= line).pop();
    if (now === current) return;
    current?.mark.removeAttribute("aria-current");
    current = now;
    if (!now) return;
    now.mark.setAttribute("aria-current", "true");
    const scroller = scale.parentElement;
    scroller.scrollLeft = now.mark.offsetLeft - scroller.clientWidth / 2;
  }
  let queued = false;
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; follow(); });
  }, { passive: true });

  $("ruler").hidden = false;
  scale.parentElement.scrollLeft = scale.scrollWidth;
  const asked = new URLSearchParams(location.search).get("filter");
  const linked = releases.some((r) => "#" + r.id === location.hash);
  const start = known.includes(asked) ? asked : linked ? "all" : read("plank-filter");
  setFilter(known.includes(start) ? start : "all");

  /* ---- Copy a link to one release -------------------------------------- */
  let timer;
  const toast = (text) => {
    $("toast").textContent = text;
    $("toast").classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => $("toast").classList.remove("show"), 2200);
  };
  document.querySelectorAll(".permalink").forEach((link) => {
    link.addEventListener("click", async (event) => {
      event.preventDefault();
      const url = new URL(location.pathname + link.getAttribute("href"), location.origin);
      history.replaceState(null, "", url);
      try {
        await navigator.clipboard.writeText(url.href);
        toast("Link copied to clipboard");
      } catch {
        toast("The link is in the address bar");
      }
    });
  });

  /* ---- Subscribe ------------------------------------------------------- */
  const form = $("subForm");
  const input = $("subEmail");
  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    $("subError").textContent = "";
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      input.setAttribute("aria-invalid", "true");
      $("subError").textContent = "Enter a valid email address.";
      input.focus();
      return;
    }
    if (!(await saveReply(form, { email }))) return;
    form.hidden = true;
    $("subSuccess").textContent = "Subscription saved for " + email + ".";
    $("subSuccess").hidden = false;
  });
})();
