(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Tour ----------
     These dates are worked out from today so the example never goes stale.
     For a real tour, write date: new Date(2027, 7, 14). A show whose date has
     passed is marked "Played" by itself. */
  const saturdayIn = (weeks) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() + weeks * 7 + (6 - day.getDay()));
    return day;
  };
  const SHOWS = [
    { date: saturdayIn(4), city: "Portland, OR", venue: "The Eel Room", state: "sold out" },
    { date: saturdayIn(5), city: "Seattle, WA", venue: "Netmender Hall" },
    { date: saturdayIn(7), city: "San Francisco, CA", venue: "The Fogbell" },
    { date: saturdayIn(8), city: "Denver, CO", venue: "Tumblewick Hall", state: "few left" },
    { date: saturdayIn(9), city: "Austin, TX", venue: "Cicada Yard" },
  ];
  const monthDay = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const monthYear = (date) => date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const today = new Date().setHours(0, 0, 0, 0);

  const first = SHOWS[0].date, last = SHOWS[SHOWS.length - 1].date;
  $("tour-window").textContent =
    last < today
      ? `The Low Tide Cathedral tour wrapped in ${SHOWS[SHOWS.length - 1].city.split(",")[0]} on ${last.toLocaleDateString("en-US", { dateStyle: "long" })}.`
      : `Low Tide Cathedral tour, ${monthYear(first) === monthYear(last) ? monthYear(last) : `${monthYear(first)} to ${monthYear(last)}`}.`;

  for (const show of SHOWS) {
    const li = document.createElement("li");
    const add = (tag, name, text) => {
      const node = document.createElement(tag);
      node.className = name;
      node.textContent = text;
      li.append(node);
      return node;
    };
    const when = add("time", "show__date", monthDay(show.date));
    when.dateTime = show.date.toLocaleDateString("en-CA");
    add("strong", "show__city", show.city);
    add("span", "show__venue", show.venue);
    if (show.date < today) add("span", "show__state", "Played");
    else if (show.state === "sold out") add("span", "show__state", "Sold out");
    else {
      const link = add("a", "show__link", show.state === "few left" ? "Few left, email to hold" : "Email for tickets");
      link.setAttribute("aria-label", `${link.textContent}, ${show.city}, ${monthDay(show.date)}`);
      link.href = `mailto:mgmt@example.com?subject=${encodeURIComponent(`Tickets for ${show.city}, ${monthDay(show.date)}`)}&body=${encodeURIComponent("How many tickets, and a name to hold them under:")}`;
    }
    $("shows").append(li);
  }

  /* ---------- Track names fitted to the page width ---------- */
  const list = $("tracks");
  const rows = [...list.querySelectorAll("button")];
  const names = rows.map((row) => row.firstElementChild);
  const fit = () => {
    for (const name of names) {
      const probe = name.cloneNode(true);
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font-size:100px";
      name.parentElement.append(probe);
      name.style.setProperty("--fit", 100 / probe.offsetWidth);
      probe.remove();
    }
  };
  document.fonts.load('100px "Bowlby One"').then(fit, fit);

  /* ---------- Player ---------- */
  const audio = $("audio"), player = $("player"), toggle = $("toggle"), seek = $("seek");
  let current = -1;
  let dragging = false;

  const clock = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
  const paint = (share) => {
    names[current].style.setProperty("--played", `${share * 100}%`);
    seek.style.setProperty("--played", `${share * 100}%`);
  };
  const labelRows = () => {
    rows.forEach((row, i) => {
      const on = i === current && !audio.paused;
      row.setAttribute("aria-label", `${on ? "Pause" : "Play"} ${names[i].textContent}`);
    });
    toggle.setAttribute("aria-label", audio.paused ? "Play" : "Pause");
    player.classList.toggle("is-playing", !audio.paused);
  };
  const start = () => audio.play().catch(() => {});

  const select = (index, play) => {
    if (index !== current) {
      if (current >= 0) {
        rows[current].parentElement.classList.remove("is-current");
        names[current].style.removeProperty("--played");
      }
      current = index;
      const row = rows[index].parentElement;
      const focused = player.contains(document.activeElement) && document.activeElement;
      row.classList.add("is-current");
      row.append(player); // the controls move under the chosen name
      if (focused) focused.focus({ preventScroll: true });
      audio.src = rows[index].dataset.src;
      $("title").textContent = names[index].textContent;
      $("audio-error").textContent = "";
      $("now").textContent = $("length").textContent = "0:00";
      seek.value = 0;
      paint(0);
    }
    if (play) start();
  };
  const step = (by) => select((current + by + rows.length) % rows.length, true);

  rows.forEach((row, i) =>
    row.addEventListener("click", () => (i === current && !audio.paused ? audio.pause() : select(i, true))),
  );
  toggle.addEventListener("click", () => (audio.paused ? start() : audio.pause()));
  $("prev").addEventListener("click", () => step(-1));
  $("next").addEventListener("click", () => step(1));
  $("play-album").addEventListener("click", () => {
    select(0, false);
    audio.currentTime = 0;
    start();
  });

  audio.addEventListener("play", labelRows);
  audio.addEventListener("pause", labelRows);
  audio.addEventListener("ended", () => step(1));
  audio.addEventListener("waiting", () => player.classList.add("is-loading"));
  for (const ready of ["playing", "canplay", "pause", "error"])
    audio.addEventListener(ready, () => player.classList.remove("is-loading"));
  audio.addEventListener("loadedmetadata", () => ($("length").textContent = clock(audio.duration)));
  audio.addEventListener("timeupdate", () => {
    if (dragging || !audio.duration) return;
    const share = audio.currentTime / audio.duration;
    seek.value = share * 100;
    seek.setAttribute("aria-valuetext", `${clock(audio.currentTime)} of ${clock(audio.duration)}`);
    $("now").textContent = clock(audio.currentTime);
    paint(share);
  });
  audio.addEventListener("error", () => {
    $("audio-error").textContent = `${names[current].textContent} won't load. Check your connection or pick another track.`;
    labelRows();
  });
  seek.addEventListener("input", () => {
    dragging = true;
    paint(seek.value / 100);
    $("now").textContent = clock((seek.value / 100) * audio.duration);
  });
  seek.addEventListener("change", () => {
    if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
    dragging = false;
  });
  // Space plays and pauses unless the key already means something where you are.
  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space" || event.target.closest("input, textarea, button, a")) return;
    event.preventDefault();
    toggle.click();
  });

  player.hidden = false;
  select(0, false);
  labelRows();
  // Dock the controls while the poster is off screen and something has been played.
  new IntersectionObserver(([entry]) => {
    player.classList.toggle("is-docked", !entry.isIntersecting && (audio.currentTime > 0 || !audio.paused));
  }).observe(list);
  // The footer leaves room for the docked player, which grows when it shows an error.
  new ResizeObserver(() => {
    document.body.style.setProperty("--player-height", `${player.offsetHeight}px`);
  }).observe(player, { box: "border-box" });

  $("title").addEventListener("click", (event) => {
    event.preventDefault();
    $("top").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" });
  });

  /* ---------- Mailing list ---------- */
  const form = $("mailing-form"), status = $("ml-status"), again = $("ml-again");
  const KEY = "tidalwolves_member";
  const joined = (name) => {
    form.classList.add("is-done");
    again.hidden = false;
    status.textContent = `You're on the mailing list, ${name}.`;
  };
  const problem = (field, message) => {
    status.textContent = message;
    field.setAttribute("aria-invalid", "true");
    field.focus();
  };
  try {
    const member = localStorage.getItem(KEY);
    if (member) joined(member);
  } catch {}

  again.addEventListener("click", () => {
    form.classList.remove("is-done");
    again.hidden = true;
    status.textContent = "";
    $("ml-name").focus();
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = $("ml-name"), email = $("ml-email");
    name.removeAttribute("aria-invalid");
    email.removeAttribute("aria-invalid");
    status.textContent = "";
    if (!name.value.trim()) return problem(name, "Enter your first name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return problem(email, "Enter a valid email address.");
    const who = name.value.trim();
    if (!(await saveReply(form, { name: who, email: email.value.trim() }))) return;
    try { localStorage.setItem(KEY, who); } catch {}
    form.reset();
    joined(who);
  });

  $("year").textContent = new Date().getFullYear();
})();
