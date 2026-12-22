// Kimchi Taco Co.: the week on a map, today's stop, and the catering form.
(function () {
  "use strict";

  // Days run Sunday 0 to Saturday 6. Hours are minutes from midnight in Los Angeles.
  // x and y place the pin on the map, in percent. A day with no hours is a day off.
  var WEEK = [
    { dow: "Sun", loc: "Boyle Heights", addr: "1st St and Boyle Ave, Los Angeles", open: 600, close: 960, x: 82, y: 66 },
    { dow: "Mon", loc: "Closed", addr: "Prep and maintenance day" },
    { dow: "Tue", loc: "Arts District", addr: "800 Traction Ave, Los Angeles", open: 660, close: 900, x: 74, y: 49 },
    { dow: "Wed", loc: "Exposition Park", addr: "700 Exposition Park Dr, Los Angeles", open: 690, close: 870, x: 58, y: 73 },
    { dow: "Thu", loc: "Boyle Heights", addr: "1st St and Boyle Ave, Los Angeles", open: 1020, close: 1260, x: 82, y: 66 },
    { dow: "Fri", loc: "Abbot Kinney, Venice", addr: "1010 Abbot Kinney Blvd, Venice", open: 690, close: 900, x: 20, y: 77 },
    { dow: "Sat", loc: "Highland Park", addr: "5651 N Figueroa St, Los Angeles", open: 720, close: 1200, x: 86, y: 28 },
  ];
  var PLACES = { "82,66": "Boyle Heights", "74,49": "Arts District", "58,73": "Expo Park", "20,77": "Venice", "86,28": "Highland Park" };
  var LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var SHORT = LONG.map(function (name) { return name.slice(0, 3); });

  var route = document.getElementById("route");
  var pins = document.getElementById("pins");
  var truck = document.getElementById("truck");
  var picked = null; // a day the visitor opened, until then the current stop is open
  var drawn = "";

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function clock(minutes) {
    var hour = Math.floor(minutes / 60);
    var rest = minutes % 60;
    return ((hour + 11) % 12) + 1 + (rest ? ":" + String(rest).padStart(2, "0") : "") + (hour >= 12 ? " PM" : " AM");
  }
  function truckTime() {
    var parts = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles", weekday: "short", year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(new Date()).forEach(function (part) { parts[part.type] = part.value; });
    return {
      day: SHORT.indexOf(parts.weekday),
      minutes: Number(parts.hour) * 60 + Number(parts.minute),
      date: new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day)),
    };
  }
  function dateLabel(now, day) {
    var date = new Date(now.date);
    date.setDate(date.getDate() + ((day - now.day + 7) % 7));
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  }

  // Today's stop until it closes, then the next one.
  function currentStop(now) {
    for (var ahead = 0; ahead < 8; ahead += 1) {
      var day = (now.day + ahead) % 7;
      var stop = WEEK[day];
      if (stop.open === undefined || (ahead === 0 && now.minutes >= stop.close)) continue;
      return day;
    }
    return now.day;
  }
  function state(now, day) {
    var stop = WEEK[day];
    var hours = clock(stop.open) + " to " + clock(stop.close);
    if (day !== now.day) return LONG[day] + ", " + dateLabel(now, day) + ", " + hours;
    if (now.minutes >= stop.close) return "Closed for today";
    if (now.minutes >= stop.open) return "Open now until " + clock(stop.close);
    return "Later today, " + hours;
  }

  function render() {
    var now = truckTime();
    var current = currentStop(now);
    if (picked === current) picked = null;
    var shown = picked === null ? current : picked;
    // Redraw only when something changed, and keep the keyboard focus where it was.
    var next = [now.day, current, shown, state(now, shown)].join();
    if (next === drawn) return;
    drawn = next;
    var active = document.activeElement;
    var focus = active.dataset.days ? '[data-days="' + active.dataset.days + '"]'
      : active.dataset.day ? '[data-day="' + active.dataset.day + '"]'
      : route.contains(active) ? ".stop a" : "";

    document.getElementById("stop-title").textContent = current === now.day ? "Today's stop" : "Next stop";
    var order = WEEK.map(function (_, index) { return (now.day + index) % 7; });

    route.replaceChildren.apply(route, order.map(function (day) {
      var stop = WEEK[day];
      var closed = stop.open === undefined;
      var item = make("li", day === shown ? "is-shown" : "");
      var row = make(closed ? "div" : "button", "day-row");
      row.append(make("b", "", stop.dow), make("span", "", stop.loc));
      if (day !== shown) row.append(make("span", "hours", closed ? "Day off" : clock(stop.open) + " to " + clock(stop.close)));
      item.append(row);
      if (closed) return item;
      row.type = "button";
      row.dataset.day = day;
      row.setAttribute("aria-expanded", String(day === shown));
      if (day === shown) {
        var body = make("div", "stop");
        var link = make("a", "btn", "Get directions");
        link.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(stop.loc + ", " + stop.addr);
        link.target = "_blank";
        link.rel = "noopener";
        body.append(make("p", "state", state(now, day)), make("p", "", stop.addr), link);
        item.append(body);
      }
      return item;
    }));

    pins.replaceChildren.apply(pins, Object.keys(PLACES).map(function (key) {
      var days = [2, 3, 4, 5, 6, 0].filter(function (day) { return WEEK[day].x + "," + WEEK[day].y === key; });
      var pin = make("button", "pin", days.map(function (day) { return WEEK[day].dow; }).join(" "));
      pin.type = "button";
      pin.append(make("span", "", PLACES[key]));
      pin.setAttribute("aria-label", PLACES[key] + ", " + days.map(function (day) { return LONG[day]; }).join(" and "));
      pin.setAttribute("aria-pressed", String(days.includes(shown)));
      pin.style.left = WEEK[days[0]].x + "%";
      pin.style.top = WEEK[days[0]].y + "%";
      pin.dataset.days = days.join(",");
      return pin;
    }));

    truck.style.left = WEEK[current].x + "%";
    truck.style.top = WEEK[current].y + "%";
    truck.removeAttribute("hidden");
    if (focus) document.querySelector(focus)?.focus({ preventScroll: true });
  }

  route.addEventListener("click", function (event) {
    var row = event.target.closest("button[data-day]");
    if (!row) return;
    picked = Number(row.dataset.day);
    render();
  });
  pins.addEventListener("click", function (event) {
    var pin = event.target.closest(".pin");
    if (!pin) return;
    // A second tap on a place with two days moves to its other day.
    var days = pin.dataset.days.split(",").map(Number);
    var open = Number(route.querySelector("[aria-expanded=true]").dataset.day);
    picked = days[(days.indexOf(open) + 1) % days.length];
    render();
  });

  render();
  setInterval(render, 60000);

  /* Catering form */
  var form = document.getElementById("catering-form");
  var saved = document.getElementById("form-status");
  function inRange(field) { return !field.validity.rangeUnderflow && !field.validity.badInput && !field.validity.stepMismatch; }
  var checks = {
    name: function (field) { return field.value.trim() !== ""; },
    email: function (field) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()); },
    date: inRange,
    guests: inRange,
  };
  function mark(name, wrong) {
    form.elements[name].setAttribute("aria-invalid", String(wrong));
    document.getElementById("cf-" + name + "-error").hidden = !wrong;
  }
  function setFirstDate() { form.elements.date.min = truckTime().date.toLocaleDateString("en-CA"); }
  setFirstDate();

  form.addEventListener("input", function (event) {
    if (event.target.getAttribute("aria-invalid") === "true") mark(event.target.name, false);
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    setFirstDate();
    var wrong = Object.keys(checks).filter(function (name) {
      var bad = !checks[name](form.elements[name]);
      mark(name, bad);
      return bad;
    });
    if (wrong.length) return form.elements[wrong[0]].focus();
    var answers = {
      name: form.elements.name.value,
      email: form.elements.email.value,
      date: form.elements.date.value,
      guests: form.elements.guests.value && String(Number(form.elements.guests.value)),
      message: form.elements.message.value,
    };
    saveReply(form, answers).then(function (result) {
      if (!result) return;
      document.getElementById("saved-detail").textContent =
        "Catering quote request saved for " + answers.name.trim().split(" ")[0] + ". Our catering coordinator reads every request.";
      form.hidden = true;
      saved.hidden = false;
      saved.focus();
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
