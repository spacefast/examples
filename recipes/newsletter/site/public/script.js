// Subscribe forms (saved by sp/replies.ts), the confirmation that replaces the
// form, and dates that keep the sample issues weekly.
(function () {
  "use strict";

  var STORE_KEY = "offcuts:saved";

  function remember(email) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ email: email, at: new Date().toISOString() }));
    } catch (e) {
      /* Private mode. The form still confirms. */
    }
  }

  function subscriber() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    } catch (e) {
      return null;
    }
  }

  document.querySelectorAll("[data-subscribe]").forEach(function (form) {
    var done = form.parentElement.querySelector(".strip__done");
    var input = form.elements.email;

    function confirm(email) {
      done.querySelector("[data-email]").textContent = email;
      form.hidden = true;
      done.hidden = false;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var email = input.value.trim();
      form.setAttribute("aria-busy", "true");
      saveReply(form, { email: email }).then(function (saved) {
        form.removeAttribute("aria-busy");
        if (!saved) return;
        remember(email);
        confirm(email);
        done.focus();
      });
    });

    done.querySelector("[data-again]").addEventListener("click", function () {
      done.hidden = true;
      form.hidden = false;
      form.reset();
      input.focus();
    });

    var known = subscriber();
    if (known && known.email) confirm(known.email);
  });

  // Issue 87 is always last Thursday's and each earlier one a week before.
  // Delete this block when you publish real issues with real dates.
  var LATEST = 87;
  var thursday = new Date();
  thursday.setHours(12, 0, 0, 0);
  thursday.setDate(thursday.getDate() - ((thursday.getDay() + 3) % 7));
  document.querySelectorAll("time[data-issue]").forEach(function (time) {
    var date = new Date(thursday);
    date.setDate(date.getDate() - 7 * (LATEST - Number(time.dataset.issue)));
    time.dateTime = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    time.textContent = date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  });

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
