const form = document.querySelector("#source");
const git = document.querySelector("#git");
const notice = document.querySelector("#notice");
const handoff = document.querySelector("#open");
if (form && git && notice && handoff) {
  let pending;
  function resetResult() {
    pending?.abort();
    handoff.hidden = true;
    handoff.removeAttribute("href");
    notice.textContent = "";
  }
  git.addEventListener("input", resetResult);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    resetResult();
    const value = git.value.trim();
    if (/[?#@]/.test(value)) {
      notice.textContent = "Paste the public address without credentials, query or fragment.";
      return;
    }
    const controller = new AbortController();
    pending = controller;
    notice.textContent = "Reading address…";
    try {
      const response = await fetch("/api/resolve/?" + new URLSearchParams({ git: value }), {
        signal: controller.signal,
      });
      const result = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        notice.textContent = result.error;
        return;
      }
      const { source, remixUrl } = result.data;
      notice.textContent = source.url + (source.path ? " / " + source.path : "");
      handoff.href = remixUrl;
      handoff.hidden = false;
      handoff.focus();
    } catch {
      if (!controller.signal.aborted) notice.textContent = "Couldn’t read this address. Try again.";
    }
  });
}

const filter = document.querySelector("#filter");
const empty = document.querySelector("#empty");
if (filter && empty) {
  const rows = document.querySelectorAll(".row");
  filter.addEventListener("input", () => {
    const term = filter.value.trim().toLowerCase();
    let matches = 0;
    for (const row of rows) {
      row.hidden = !(row.textContent ?? "").toLowerCase().includes(term);
      if (!row.hidden) matches++;
    }
    empty.hidden = matches > 0;
  });
}

const copy = document.querySelector("#copy");
const promptText = document.querySelector("#prompt");
if (copy && promptText) {
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(promptText.textContent ?? "");
      copy.textContent = "Copied";
    } catch {
      window.getSelection()?.selectAllChildren(promptText);
      copy.textContent = "Select and copy";
    }
  });
}
