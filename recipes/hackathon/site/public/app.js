/* RamHacks: the 36-hour dial, its schedule, the countdown and the registration form. */
(function () {
  "use strict";

  // Set your own Saturday as "YYYY-MM-DD". While this is empty, the example uses the next
  // third Saturday in October.
  const DATE = "";
  const ZONE = "America/Denver"; // the venue's time zone
  const HOURS = 36; // Saturday 8:00 AM to Sunday 8:00 PM
  const KICKOFF = 2; // hours after the doors open
  const HACKING = 3.5;
  const DEADLINE = 26;
  const DUSK = 10; // 6:00 PM
  const DAWN = 23; // 7:00 AM
  const HOUR = 3600000;

  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];

  /* ---- date ---- */
  // The clock at the venue for a given moment, kept as if it were UTC.
  const clock = (time) => Date.parse(`${new Date(time).toLocaleString("sv-SE", { timeZone: ZONE }).replace(" ", "T")}Z`);
  // The moment that clock shows a given time, in summer or winter.
  const moment = (time) => {
    const near = 2 * time - clock(time);
    return near + time - clock(near);
  };
  // Doors open at 8:00 AM.
  function doors(year) {
    const first = new Date(Date.UTC(year, 9, 1)).getUTCDay();
    return Date.UTC(year, 9, 1 + ((6 - first + 7) % 7) + 14, 8);
  }
  let start, saturday, sunday, year, over;
  const show = (time, options) => new Date(time).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
  const sofar = () => (clock(Date.now()) - start) / HOUR; // hours since the doors opened
  const until = (hour) => duration(moment(start + hour * HOUR) - Date.now());

  // Works out which weekend the page is about. A page left open can outlive it, so this runs
  // again on a timer and before the form is sent. Returns whether anything changed.
  function checkDate() {
    const thisYear = new Date().getUTCFullYear();
    const next = DATE
      ? Date.parse(DATE) + 8 * HOUR
      : [doors(thisYear), doors(thisYear + 1)].find((time) => time + HOURS * HOUR > clock(Date.now()));
    const ended = clock(Date.now()) - next >= HOURS * HOUR;
    if (next === start && ended === over) return false;
    [start, over] = [next, ended];
    saturday = show(start, { month: "long", day: "numeric" });
    sunday = show(start + 24 * HOUR, { month: "long", day: "numeric" });
    year = Number(show(start, { year: "numeric" }));
    all("[data-sat]").forEach((node) => (node.textContent = saturday));
    all("[data-sun]").forEach((node) => (node.textContent = sunday));
    all("[data-year]").forEach((node) => (node.textContent = year));
    if (over) {
      all("[data-cta]").forEach((node) => (node.textContent = node.closest("nav") ? "Waitlist" : `Join the ${year + 1} waitlist`));
      $("register-title").textContent = `Join the RamHacks ${year + 1} waitlist`;
      $("register-lede").textContent = "Registration opens next fall.";
      $("submit").textContent = "Join waitlist";
    }
    return true;
  }
  checkDate();

  /* ---- dial ---- */
  const dial = $("dial");
  const buttons = all("[data-at]");
  const at = (button) => Number(button.dataset.at);
  const point = (hour, radius) => {
    const angle = (hour / HOURS) * Math.PI * 2;
    return [Math.sin(angle) * radius, -Math.cos(angle) * radius];
  };
  const arc = (from, to, outer, inner) => {
    const big = to - from > HOURS / 2 ? 1 : 0;
    return `M${point(from, outer)}A${outer} ${outer} 0 ${big} 1 ${point(to, outer)}L${point(to, inner)}A${inner} ${inner} 0 ${big} 0 ${point(from, inner)}z`;
  };
  let marks = "";
  for (let hour = 0; hour < HOURS; hour++) {
    const night = hour >= DUSK && hour < DAWN;
    const [x, y] = point(hour + 0.5, 453);
    marks += `<path class="${night ? "night" : "light"}" d="${arc(hour + 0.03, hour + 0.97, 494, 412)}"/>
      <text class="${night ? "night-text" : ""}" x="${x}" y="${y}" transform="rotate(${((hour + 0.5) / HOURS) * 360} ${x} ${y})">${(hour + 7) % 12 + 1}</text>`;
  }
  dial.innerHTML = `<circle class="face" r="495"/>${marks}
    <path class="hacking" d="${arc(HACKING, DEADLINE, 400, 388)}"/>
    ${buttons.map((button) => `<circle class="stop" r="8" cx="${point(at(button), 372)[0]}" cy="${point(at(button), 372)[1]}"/>`).join("")}
    <g class="hand" id="hand"><path d="M0-412l17 34h-34z"/></g>`;
  const stops = all("#dial .stop");
  let turn = 0;
  function pointTo(hour) {
    // Take the short way round.
    const target = (hour / HOURS) * 360;
    turn += ((target - turn + 540) % 360) - 180;
    $("hand").style.transform = `rotate(${turn}deg)`;
  }

  /* ---- centre of the dial ---- */
  const panel = $("panel");
  let chosen = null;
  const many = (count, unit) => `${count} ${unit}${count === 1 ? "" : "s"}`;
  function duration(ms) {
    const minutes = Math.max(0, Math.floor(ms / 60000));
    const parts = [[Math.floor(minutes / 1440), "day"], [Math.floor(minutes / 60) % 24, "hour"], [minutes % 60, "minute"]];
    return parts.filter(([count], i) => count || i === 2).map(([count, unit]) => many(count, unit)).join(", ");
  }
  function panelLines() {
    const now = sofar();
    if (chosen) {
      const [time, title, text] = chosen.children;
      return [`${at(chosen) < 24 ? "Saturday" : "Sunday"}, ${time.textContent}`, title.textContent, text.textContent];
    }
    if (over) return [`RamHacks ${year} ended ${sunday}`, "", `500 students built projects over 36 hours at Rampart State University.`];
    if (now < KICKOFF) return [`${saturday} and ${sunday.split(" ")[1]}, Aurora, Colorado`, "", `Kickoff in ${until(KICKOFF)}`];
    const next = buttons.find((button) => at(button) > now);
    const upNext = next ? `Up next at ${next.children[0].textContent}: ${next.children[1].textContent}` : "";
    if (now < HACKING) return ["", `Hacking begins in ${until(HACKING)}`, at(next) < HACKING ? upNext : ""];
    return now < DEADLINE
      ? ["Hacking live", `Submissions close in ${until(DEADLINE)}`, upNext]
      : ["Submissions are closed", "", upNext];
  }
  function draw() {
    const lines = panelLines();
    if (panel.dataset.lines !== lines.join("|")) {
      panel.dataset.lines = lines.join("|");
      panel.replaceChildren(...lines.map((line, i) => {
        const node = document.createElement(i === 2 ? "span" : i ? "strong" : "b");
        node.textContent = line;
        return node;
      }).filter((node) => node.textContent));
    }
    if (!chosen) pointTo(over ? 0 : Math.max(0, Math.min(HOURS, sofar())));
  }
  function choose(button) {
    chosen = chosen === button ? null : button;
    buttons.forEach((other, i) => {
      other.setAttribute("aria-pressed", String(other === chosen));
      stops[i].classList.toggle("on", other === chosen);
    });
    leaders();
    if (chosen) pointTo(at(chosen));
    draw();
  }
  buttons.forEach((button) => button.addEventListener("click", () => choose(button)));
  dial.addEventListener("click", (event) => {
    const box = dial.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    const hour = ((Math.atan2(x, -y) / (Math.PI * 2) + 1) % 1) * HOURS;
    const far = (button) => Math.min(Math.abs(at(button) - hour), HOURS - Math.abs(at(button) - hour));
    choose(buttons.toSorted((a, b) => far(a) - far(b))[0]);
  });

  /* ---- lines from the dial to the schedule, on wide screens ---- */
  const lines = document.querySelector(".leaders");
  function leaders() {
    if (getComputedStyle(lines).display === "none") return;
    const frame = $("clock").getBoundingClientRect();
    const box = dial.getBoundingClientRect();
    lines.innerHTML = buttons.map((button) => {
      const label = button.getBoundingClientRect();
      const [px, py] = point(at(button), 497).map((n) => (n * box.width) / 1000);
      const x = box.left + box.width / 2 + px - frame.left;
      const y = box.top + box.height / 2 + py - frame.top;
      const right = at(button) < HOURS / 2;
      const end = (right ? label.left - 8 : label.right + 8) - frame.left;
      const middle = label.top + label.height / 2 - frame.top;
      return `<path class="${button === chosen ? "on" : ""}" d="M${x} ${y}L${end + (right ? -16 : 16)} ${middle}H${end}"/>`;
    }).join("");
  }
  new ResizeObserver(leaders).observe($("clock"));
  document.fonts.ready.then(leaders);
  draw();
  setInterval(() => {
    if (checkDate()) explain();
    draw();
  }, 10000);

  /* ---- registration ---- */
  const form = $("register-form");
  // The weekend ended under an open form. Keep what was typed and say what the button does now.
  function explain() {
    if (!form.elements.name.value && !form.elements.email.value) return;
    $("moved").textContent = over
      ? `This hackathon has ended, and only the ${year + 1} waitlist is open. Check your details and select "Join waitlist".`
      : `This hackathon has ended, so this form now registers you for ${saturday}, ${year}. Check your details and select "Register".`;
  }
  const check = (field, good) => {
    $(`${field.id}-error`).hidden = good;
    field.setAttribute("aria-invalid", String(!good));
    return good;
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (checkDate()) {
      draw();
      return explain();
    }
    const { name, email, school, experience } = form.elements;
    const goodName = check(name, name.value.trim() !== "");
    const goodEmail = check(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()));
    if (!goodName) return name.focus();
    if (!goodEmail) return email.focus();
    const answers = { name: name.value, email: email.value, school: school.value, experience: experience.value, event: String(over ? year + 1 : year), list: over ? "waitlist" : "registration" };
    // The weekend can end while this is being saved.
    const message = over ? "Waitlist entry saved, " : "Registration saved, ";
    const after = over ? "." : `. See you ${saturday} at the Engineering Commons.`;
    if (!(await saveReply(form, answers))) return;
    const first = answers.name.trim().split(/\s+/)[0];
    $("printed-name").textContent = first;
    $("printed-name").style.setProperty("--letters", Math.max(4, first.length));
    $("printed-school").textContent = answers.school.trim();
    $("form-status").textContent = message + first + after;
    form.hidden = true;
    $("printed").hidden = false;
    $("form-status").focus();
  });
})();
