// Today's event and hours, and the back room form.
(function () {
  "use strict";
  document.getElementById("year").textContent = new Date().getFullYear();

  // The bar closes as late as 2 AM, so its day runs until 3 AM in Philadelphia.
  function showToday() {
    var zone = { timeZone: "America/New_York" };
    var date = new Date().toLocaleDateString("en-CA", zone);
    var hour = Number(new Date().toLocaleTimeString("en-GB", zone).slice(0, 2));
    var day = String((new Date(date).getUTCDay() + (hour < 3 ? 6 : 7)) % 7);
    document.querySelectorAll("[data-days]").forEach(function (row) {
      row.classList.toggle("is-today", row.dataset.days.split(",").includes(day));
    });
    document.querySelectorAll(".week [data-day]").forEach(function (row) {
      row.classList.toggle("is-today", row.dataset.day === day);
    });
    var event = document.querySelector(".week .is-today");
    document.querySelector("#today h2").textContent = "Today: " + event.querySelector("th").firstChild.textContent;
    document.querySelector("#today p").textContent = "Starts at " + event.children[2].textContent + ". " + event.children[3].textContent + ".";
    document.getElementById("bookForm").elements.date.min = date;
  }
  showToday();
  setInterval(showToday, 60000);

  /* Back room form */
  var form = document.getElementById("bookForm");
  var success = document.getElementById("bookSuccess");

  function mark(field, wrong) {
    field.setAttribute("aria-invalid", String(wrong));
    document.getElementById(field.id + "-error").hidden = !wrong;
  }
  form.addEventListener("input", function (event) {
    if (event.target.getAttribute("aria-invalid") === "true") mark(event.target, false);
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    showToday(); // midnight may have passed, so refresh the earliest date
    var fields = ["name", "email", "date", "guests"].map(function (key) { return form.elements[key]; });
    var wrong = fields.filter(function (field) {
      var bad = !field.checkValidity() || !field.value.trim();
      mark(field, bad);
      return bad;
    });
    if (wrong.length) return wrong[0].focus();
    var guest = form.elements.name.value.trim();
    saveReply(form, {
      name: guest,
      email: form.elements.email.value,
      date: form.elements.date.value,
      guests: form.elements.guests.value,
      notes: form.elements.notes.value,
    }).then(function (saved) {
      if (!saved) return;
      document.getElementById("savedDetail").textContent = "Saved for " + guest + ". Our events manager reads every request.";
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });
  });
})();
