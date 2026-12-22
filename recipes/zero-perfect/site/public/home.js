// The home page is a static file, so it borrows the list from /list/, already rendered
// for whoever is looking. The forms in it post to the same mutations and carry on at
// /list/. Without JavaScript the page keeps its link to the list.
(() => {
  const place = document.getElementById("list");
  const REFRESH_MS = 10000;
  let busy = false;

  async function load() {
    const response = await fetch("/list/", { cache: "no-store" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    if (!page.querySelector("main .items")) throw new Error("No list in the response");
    return page;
  }

  async function start() {
    try {
      const page = await load();
      const main = page.querySelector("main");
      main.querySelector("h1").remove();
      place.replaceChildren(...main.childNodes);
      document.getElementById("account").replaceChildren(...page.querySelector(".account").childNodes);
      setInterval(refresh, REFRESH_MS);
      document.addEventListener("visibilitychange", refresh);
    } catch {
      place.querySelector(".waiting").remove();
      const alert = document.createElement("p");
      alert.setAttribute("role", "alert");
      alert.textContent = "Could not reach the list. Check your connection and try again.";
      place.prepend(alert);
    }
    place.removeAttribute("aria-busy");
  }

  // Swap only the items, so a draft in the add form is never touched.
  async function refresh() {
    if (document.hidden || busy) return;
    busy = true;
    try {
      const next = (await load()).querySelector("[data-sp-live]");
      const now = place.querySelector("[data-sp-live]");
      if (next.innerHTML !== now.innerHTML && !now.contains(document.activeElement)) {
        now.replaceChildren(...next.childNodes);
      }
    } catch {
      // keep what is on screen and try again on the next round
    }
    busy = false;
  }

  start();
})();
