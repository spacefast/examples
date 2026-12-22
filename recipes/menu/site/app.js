// Kaze Ramen House: opening hours and the photo viewer. The page reads fine without it.
(function () {
  "use strict";

  document.getElementById("year").textContent = new Date().getFullYear();

  // Minutes from midnight in Brooklyn, Sunday first. null means closed.
  var HOURS = [[720, 1260], null, [690, 1320], [690, 1320], [690, 1320], [690, 1380], [720, 1380]];
  var NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function clock(minutes) {
    var hour = Math.floor(minutes / 60);
    var rest = minutes % 60;
    return ((hour + 11) % 12) + 1 + (rest ? ":" + String(rest).padStart(2, "0") : "") + (hour >= 12 ? " PM" : " AM");
  }
  function showHours() {
    var parts = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(new Date()).forEach(function (part) { parts[part.type] = part.value; });
    var day = NAMES.indexOf(parts.weekday);
    var minutes = Number(parts.hour) * 60 + Number(parts.minute);
    var today = HOURS[day];
    var text = today && minutes >= today[0] && minutes < today[1] ? "Open now until " + clock(today[1]) : "";
    for (var ahead = 0; !text; ahead += 1) {
      var next = HOURS[(day + ahead) % 7];
      if (!next || (ahead === 0 && minutes >= next[0])) continue;
      var when = ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : NAMES[(day + ahead) % 7];
      text = "Closed now, opens " + when + " at " + clock(next[0]);
    }
    document.getElementById("openNow").textContent = text;
    document.querySelectorAll("#hoursList tr").forEach(function (row) {
      var isToday = Number(row.dataset.day) === day;
      row.classList.toggle("today", isToday);
      if (isToday) row.setAttribute("aria-current", "date");
      else row.removeAttribute("aria-current");
    });
  }
  showHours();
  setInterval(showHours, 60000);

  // Photo viewer. <dialog> handles Escape, the focus trap and returning focus.
  var photos = Array.from(document.querySelectorAll("#gallery button"));
  var viewer = document.getElementById("lightbox");
  var image = document.getElementById("lbImg");
  var current = 0;

  function show(index) {
    current = (index + photos.length) % photos.length;
    image.src = photos[current].dataset.full;
    image.alt = photos[current].querySelector("img").alt;
    document.getElementById("lbCap").textContent = photos[current].querySelector("span").textContent;
  }
  photos.forEach(function (photo, index) {
    photo.addEventListener("click", function () {
      show(index);
      viewer.showModal();
    });
  });
  document.getElementById("lbClose").addEventListener("click", function () { viewer.close(); });
  document.getElementById("lbPrev").addEventListener("click", function () { show(current - 1); });
  document.getElementById("lbNext").addEventListener("click", function () { show(current + 1); });
  viewer.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") show(current + 1);
    if (event.key === "ArrowLeft") show(current - 1);
  });
})();
