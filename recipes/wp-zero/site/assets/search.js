// The search box. The server searches, so typing downloads a few results
// instead of every article.

const form = document.querySelector("[data-search]");
const input = form?.querySelector("input");
const panel = document.getElementById("search-panel");
const meta = document.getElementById("search-meta");
const list = document.getElementById("search-results");
const clear = document.getElementById("search-clear");

if (form && input && panel && meta && list && clear) {
  let timer;
  let latest = 0;

  const close = () => {
    panel.hidden = true;
    list.replaceChildren();
    meta.textContent = "";
  };

  const render = ({ query, indexed, results }) => {
    panel.hidden = false;
    list.replaceChildren();

    if (results.length === 0) {
      meta.textContent = `No articles match "${query}".`;
      return;
    }

    meta.textContent = `${results.length} of ${indexed} articles match "${query}".`;
    for (const hit of results) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = hit.url;
      const title = document.createElement("strong");
      title.textContent = hit.title;
      const excerpt = document.createElement("span");
      excerpt.textContent = hit.excerpt;
      link.append(title, excerpt);
      item.append(link);
      list.append(item);
    }
  };

  const run = async (query) => {
    const ticket = ++latest;
    try {
      const response = await fetch(
        `/wp-json/spacepress/v1/actions/searchArticles?q=${encodeURIComponent(query)}`,
        { signal: AbortSignal.timeout(15000) },
      );
      if (!response.ok) throw new Error(String(response.status));
      const { data } = await response.json();
      // A slow response for an older keystroke must never overwrite a newer one.
      if (ticket === latest) render(data);
    } catch {
      if (ticket !== latest) return;
      panel.hidden = false;
      list.replaceChildren();
      meta.textContent = "Search is unavailable right now.";
    }
  };

  input.addEventListener("input", () => {
    const query = input.value.trim();
    clearTimeout(timer);
    if (query.length < 2) {
      latest++;
      close();
      return;
    }
    timer = setTimeout(() => void run(query), 180);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(timer);
    const query = input.value.trim();
    if (query.length >= 2) void run(query);
  });

  const reset = () => {
    clearTimeout(timer);
    input.value = "";
    latest++;
    close();
    input.focus();
  };
  clear.addEventListener("click", reset);
  for (const place of [input, panel]) {
    place.addEventListener("keydown", (event) => {
      if (event.key === "Escape") reset();
    });
  }
}
