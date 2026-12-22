// Ironclad Barber Co.: opening hours, price board and booking form.
(function () {
  "use strict";

  document.getElementById("year").textContent = String(new Date().getFullYear());

  /* ---- Open or closed, on Brooklyn time ---- */
  // Index 0 is Sunday. Hours are [open, close] on a 24-hour clock, null when closed.
  var schedule = [[10, 15], null, [9, 19], [9, 19], [9, 19], [9, 20], [8, 17]];
  var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function shopClock() {
    var parts = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(new Date()).forEach(function (part) { parts[part.type] = part.value; });
    return { day: names.indexOf(parts.weekday), hour: Number(parts.hour) + Number(parts.minute) / 60 };
  }
  function hourLabel(hour) {
    return ((hour + 11) % 12) + 1 + (hour >= 12 ? " PM" : " AM");
  }
  function showStatus() {
    var now = shopClock();
    var today = schedule[now.day];
    var open = Boolean(today) && now.hour >= today[0] && now.hour < today[1];
    var text = open ? "Open until " + hourLabel(today[1]) : "";
    for (var ahead = 0; !text; ahead += 1) {
      var day = (now.day + ahead) % 7;
      var next = schedule[day];
      if (!next || (ahead === 0 && now.hour >= next[0])) continue;
      text = "Closed, opens " + (ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : names[day]) + " at " + hourLabel(next[0]);
    }
    document.getElementById("open-status").textContent = text;
    document.getElementById("pole").classList.toggle("is-open", open);
    document.querySelectorAll(".hours tr").forEach(function (row) {
      var isToday = Number(row.dataset.day) === now.day;
      row.classList.toggle("is-today", isToday);
      if (isToday) row.setAttribute("aria-current", "date");
      else row.removeAttribute("aria-current");
    });
  }
  showStatus();
  setInterval(showStatus, 60000);

  /* ---- Price board: a row or a barber loads into the form ---- */
  var form = document.getElementById("book-form");
  var success = document.getElementById("book-success");
  var picked = document.getElementById("picked");

  function showPicked() {
    var service = form.elements.service.value;
    var match = null;
    document.querySelectorAll("[data-service]").forEach(function (row) {
      var same = row.dataset.service === service;
      row.classList.toggle("is-picked", same);
      if (same) match = row;
    });
    picked.hidden = !match;
    if (!match) return;
    document.getElementById("picked-name").textContent = service;
    document.getElementById("picked-price").textContent = match.querySelector(".price").textContent;
    document.getElementById("picked-time").textContent = match.querySelector(".time").textContent;
  }
  function openForm() {
    success.hidden = true;
    form.hidden = false;
  }
  document.querySelectorAll("[data-service], [data-barber]").forEach(function (link) {
    link.addEventListener("click", function () {
      openForm();
      if (link.dataset.service) {
        form.elements.service.value = link.dataset.service;
        setError("service", false);
        showPicked();
      } else {
        form.elements.barber.value = link.dataset.barber;
      }
    });
  });
  form.elements.service.addEventListener("change", showPicked);

  /* ---- Booking form ---- */
  var validators = {
    service: function (value) { return value !== ""; },
    name: function (value) { return value.trim().length >= 2; },
    phone: function (value) { return value.replace(/\D/g, "").length >= 7; },
  };
  function setError(id, wrong) {
    form.elements[id].setAttribute("aria-invalid", String(wrong));
    document.getElementById(id + "-error").hidden = !wrong;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var wrong = Object.keys(validators).filter(function (id) {
      var bad = !validators[id](form.elements[id].value);
      setError(id, bad);
      return bad;
    });
    if (wrong.length) {
      form.elements[wrong[0]].focus();
      return;
    }

    var answers = {
      name: form.elements.name.value,
      phone: form.elements.phone.value,
      service: form.elements.service.value,
      barber: form.elements.barber.value,
      when: form.elements.when.value,
    };
    saveReply(form, answers).then(function (saved) {
      if (!saved) return;
      var barber = answers.barber === "No preference" ? "" : " with " + answers.barber;
      var when = answers.when.trim() ? " for " + answers.when.trim() : "";
      document.getElementById("success-detail").textContent =
        "Chair request saved for " + answers.name.trim().split(" ")[0] + ": " + answers.service + barber + when +
        ". We check requests at the front desk.";
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      success.scrollIntoView({ block: "center" });
    });
  });

  form.addEventListener("input", function (event) {
    if (event.target.getAttribute("aria-invalid") === "true") setError(event.target.id, false);
  });

  document.getElementById("book-again").addEventListener("click", function () {
    openForm();
    form.reset();
    showPicked();
    form.elements.service.focus();
  });
})();
