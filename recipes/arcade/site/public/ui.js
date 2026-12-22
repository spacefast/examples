// Today's event and hours, and the back room form.
(function () {
  "use strict";
  document.getElementById("year").textContent = new Date().getFullYear();

  // The bar closes as late as 2 AM, so its day runs until 3 AM in Philadelphia.
  var name = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short" }).format(Date.now() - 3 * 3600 * 1000);
  var day = String(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(name));
  document.querySelectorAll("[data-days]").forEach(function (row) {
    if (row.dataset.days.split(",").includes(day)) row.classList.add("is-today");
  });
  var event = document.querySelector('.week [data-day="' + day + '"]');
  event.classList.add("is-today");
  var title = event.querySelector("th");
  document.querySelector("#today h2").textContent = "Today: " + title.firstChild.textContent;
  document.querySelector("#today p").textContent = "Starts at " + event.children[2].textContent + ". " + event.children[3].textContent + ".";

  /* Back room form */
  var form = document.getElementById("bookForm");
  var success = document.getElementById("bookSuccess");
  form.elements.date.min = new Date().toLocaleDateString("en-CA");

  function mark(field, wrong) {
    field.setAttribute("aria-invalid", String(wrong));
    document.getElementById(field.id + "-error").hidden = !wrong;
  }
  form.addEventListener("input", function (event) {
    if (event.target.getAttribute("aria-invalid") === "true") mark(event.target, false);
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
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
