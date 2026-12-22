// Northbound: the bag's own QR code, the grind choice, and two copy buttons.
(function () {
  "use strict";

  var SHARE_URL = /^https?:/.test(location.href) ? location.href.split("#")[0] : "https://qr.view.fast/";
  var toast = document.getElementById("toast");
  document.getElementById("year").textContent = new Date().getFullYear();

  // The shop gets the chosen grind with the code already applied.
  var reorder = document.getElementById("reorderBtn");
  document.querySelectorAll('[name="grind"]').forEach(function (choice) {
    function apply() {
      if (!choice.checked) return;
      var url = new URL(reorder.href);
      url.searchParams.set("grind", choice.value);
      reorder.href = url.href;
    }
    choice.addEventListener("change", apply);
    apply();
  });

  function copyButton(id, text, done) {
    var button = document.getElementById(id);
    var label = button.textContent;
    var timer;
    button.addEventListener("click", function () {
      var write = navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject();
      write.then(
        function () { return [ "Copied", done ]; },
        function () { return [ "Not copied", "Could not copy. Select it and copy by hand: " + text ]; }
      ).then(function (result) {
        button.textContent = result[0];
        toast.textContent = result[1];
        clearTimeout(timer);
        timer = setTimeout(function () { button.textContent = label; }, 2500);
      });
    });
  }
  copyButton("copyCode", "REFILL20", "Code REFILL20 copied");
  copyButton("copyLink", SHARE_URL, "Link copied to clipboard");

  var box = document.getElementById("qrcode");
  document.getElementById("qrUrl").textContent = SHARE_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");
  if (typeof window.qrcode !== "function") {
    box.removeAttribute("role");
    box.textContent = "Scan the printed code, or copy the link below.";
    return;
  }
  var qr = window.qrcode(0, "M");
  qr.addData(SHARE_URL);
  qr.make();
  box.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 0, scalable: true });
  box.querySelector("svg").setAttribute("shape-rendering", "crispEdges");
})();
