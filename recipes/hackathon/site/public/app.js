/* ===== RamHacks 2026 ===== */
(function () {
  "use strict";

  // Event window, Mountain Daylight Time (UTC-06:00 in mid-October).
  var KICKOFF = new Date("2026-10-17T10:00:00-06:00"); // Opening ceremony
  var ENDS    = new Date("2026-10-18T22:00:00-06:00"); // Closing / pack-up

  /* ---------- Countdown ---------- */
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function setText(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function renderCountdown() {
    var now = Date.now();
    var clock = document.getElementById("countdown-clock");
    var label = document.getElementById("countdown-label");
    var wrap = document.getElementById("countdown");
    if (!clock || !wrap) return false;

    if (now >= ENDS.getTime()) {
      // Event over.
      clock.innerHTML =
        '<span class="countdown-live"><span class="live-dot" style="background:var(--ink-mute);animation:none"></span>' +
        "RamHacks 2026 ended October 18. See you in 2027.</span>";
      if (label) label.textContent = "RamHacks 2026";
      return false; // stop ticking
    }

    if (now >= KICKOFF.getTime()) {
      // Event live — count down to closing instead.
      wrap.classList.add("is-live");
      if (label) label.textContent = "Hacking is live. Submissions close in";
      var rem = ENDS.getTime() - now;
      renderClock(clock, rem, true);
      return true;
    }

    // Before kickoff.
    if (label) label.textContent = "Kickoff in";
    renderClock(clock, KICKOFF.getTime() - now, false);
    return true;
  }

  function renderClock(clock, ms, live) {
    var totalSec = Math.floor(ms / 1000);
    var days = Math.floor(totalSec / 86400);
    var hours = Math.floor((totalSec % 86400) / 3600);
    var mins = Math.floor((totalSec % 3600) / 60);
    var secs = totalSec % 60;

    // If JS was replaced (live state used innerHTML), rebuild the unit markup.
    if (!document.getElementById("cd-days")) {
      clock.innerHTML =
        unit("cd-days", "days") + sep() +
        unit("cd-hours", "hrs") + sep() +
        unit("cd-mins", "min") + sep() +
        unit("cd-secs", "sec");
    }
    setText("cd-days", pad(days));
    setText("cd-hours", pad(hours));
    setText("cd-mins", pad(mins));
    setText("cd-secs", pad(secs));
  }
  function unit(id, word) {
    return '<div class="cd-unit"><span class="cd-num" id="' + id + '">--</span><span class="cd-word">' + word + "</span></div>";
  }
  function sep() { return '<span class="cd-sep" aria-hidden="true">:</span>'; }

  function startCountdown() {
    if (renderCountdown() === false) return;
    var timer = setInterval(function () {
      if (renderCountdown() === false) clearInterval(timer);
    }, 1000);
  }

  /* ---------- Schedule ---------- */
  var SCHEDULE = {
    sat: [
      { time: "8:00 AM",  title: "Check-in and breakfast",     desc: "Pick up your badge, bag, and breakfast. Wi-Fi details at the desk.", tag: "food" },
      { time: "10:00 AM", title: "Opening ceremony",           desc: "Welcome, sponsor introductions, prize tracks, and rules.", key: true },
      { time: "11:00 AM", title: "Team-formation mixer",       desc: "Find teammates or pitch an idea if you arrived solo." },
      { time: "11:30 AM", title: "Hacking begins",             desc: "Start building. Submissions close Sunday at 10:00 AM.", key: true },
      { time: "1:00 PM",  title: "Workshop: Intro to APIs",    desc: "Hands-on starter session. Make your first API request in 30 minutes.", tag: "work" },
      { time: "1:30 PM",  title: "Lunch",                      desc: "Burrito bar in the Commons atrium.", tag: "food" },
      { time: "3:00 PM",  title: "Workshop: Ship your first AI app", desc: "Build a working LLM demo with mentors from Nimbus.", tag: "work" },
      { time: "6:00 PM",  title: "Dinner",                     desc: "Wood-fired pizza and salad in the Commons atrium.", tag: "food" },
      { time: "8:00 PM",  title: "Cup-stacking tournament",    desc: "Optional break. Winner gets a mechanical keyboard. Bracket on Discord." },
      { time: "11:59 PM", title: "Midnight snack",             desc: "Mac and cheese and cold brew.", tag: "food" }
    ],
    sun: [
      { time: "8:00 AM",  title: "Breakfast",                  desc: "Pancakes, fruit, and coffee.", tag: "food" },
      { time: "10:00 AM", title: "Submissions due",            desc: "Submit your project on Devpost by 10:00 AM.", key: true },
      { time: "11:00 AM", title: "Project expo",               desc: "Demo your project to judges and other teams." },
      { time: "1:00 PM",  title: "Lunch",                      desc: "Tacos in the Commons atrium.", tag: "food" },
      { time: "2:00 PM",  title: "Finalist demos",             desc: "Top teams present on the main stage. Three minutes each." },
      { time: "4:00 PM",  title: "Sponsor demos and raffle",   desc: "Live demos from sponsors and a hardware raffle." },
      { time: "6:00 PM",  title: "Closing ceremony and awards", desc: "Track winners, grand prize, and group photo.", key: true },
      { time: "7:00 PM",  title: "Pack up",                    desc: "Event wraps up. Safe travels home." }
    ]
  };

  function renderAgenda(dayKey) {
    var panel = document.getElementById("panel-" + dayKey);
    if (!panel) return;
    panel.innerHTML = "";
    SCHEDULE[dayKey].forEach(function (item) {
      var li = document.createElement("li");
      li.className = "agenda-item" + (item.key ? " is-key" : "");

      var time = document.createElement("div");
      time.className = "ag-time";
      time.textContent = item.time;

      var body = document.createElement("div");
      body.className = "ag-body";
      var tag = "";
      if (item.tag === "food") tag = '<span class="ag-tag tag-food">food</span>';
      else if (item.tag === "work") tag = '<span class="ag-tag tag-work">workshop</span>';
      body.innerHTML =
        '<p class="ag-title">' + item.title + tag + "</p>" +
        '<p class="ag-desc">' + item.desc + "</p>";

      li.appendChild(time);
      li.appendChild(body);
      panel.appendChild(li);
    });
  }

  function initSchedule() {
    renderAgenda("sat");
    renderAgenda("sun");

    var tabs = Array.prototype.slice.call(document.querySelectorAll(".day-tab"));
    function activate(day) {
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-day") === day;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById("panel-" + t.getAttribute("data-day"));
        if (panel) panel.hidden = !on;
      });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { activate(tab.getAttribute("data-day")); });
      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
          activate(next.getAttribute("data-day"));
          next.focus();
        }
      });
    });
  }

  /* ---------- FAQ accordion ---------- */
  function initFaq() {
    var buttons = document.querySelectorAll(".faq-q");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") === "true";
        var panel = btn.parentElement.parentElement.querySelector(".faq-a");
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        if (panel) panel.hidden = open;
      });
    });
  }

  /* ---------- Registration form ---------- */
  function initForm() {
    var form = document.getElementById("register-form");
    if (!form) return;
    var status = document.getElementById("form-status");

    function setInvalid(el, bad) { el.setAttribute("aria-invalid", bad ? "true" : "false"); }
    function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements["name"];
      var email = form.elements["email"];
      var ok = true;

      if (!name.value.trim()) { setInvalid(name, true); ok = false; } else setInvalid(name, false);
      if (!emailOk(email.value.trim())) { setInvalid(email, true); ok = false; } else setInvalid(email, false);

      if (!ok) {
        status.textContent = "Enter your name and a valid email address.";
        status.className = "form-status err";
        (name.getAttribute("aria-invalid") === "true" ? name : email).focus();
        return;
      }

      status.textContent = "";
      saveReply(form, {
        name: name.value,
        email: email.value,
        school: form.elements["school"].value,
        experience: form.elements["experience"].value,
      }).then(function (saved) {
        if (!saved) return;
        var first = name.value.trim().split(" ")[0];
        form.querySelectorAll(".field, button[type=submit], .form-fine").forEach(function (n) { n.style.display = "none"; });
        status.textContent =
          "Registration saved, " + first + ". See you October 17 at the Engineering Commons.";
        status.className = "form-status ok";
        status.style.fontSize = "1.02rem";
        if (status.focus) status.focus();
      });
    });
  }

  function init() {
    startCountdown();
    initSchedule();
    initFaq();
    initForm();
    var yr = document.getElementById("year");
    if (yr) yr.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
