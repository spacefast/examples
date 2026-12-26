// Sends answers to the saveReply mutation in sp/replies.ts.
// Trying again with the same answers reuses the ID, so a lost response never saves twice. A page
// that keeps its own submissionId sends it with the answers and handles a conflict itself.
let lastTry = { answers: "", id: "" };

export async function postReply(answers) {
  const key = JSON.stringify(answers);
  if (lastTry.answers !== key) lastTry = { answers: key, id: crypto.randomUUID() };
  // Another form on the page can start its own save before this one finishes.
  const { id } = lastTry;
  const offline = "We couldn't save that. Check your connection and try again.";
  const send = () =>
    fetch("/wp-json/spacepress/v1/actions/saveReply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId: id, ...answers }),
      signal: AbortSignal.timeout(15000),
    }).catch(() => {
      throw new Error(offline);
    });
  let response = await send();
  // Two visitors can save the same new address or bed at once. The second try finds the first one's row.
  if (response.status === 409 && !answers.submissionId) response = await send();
  if (response.ok) {
    const { data } = await response.json();
    if (lastTry.id === id) lastTry = { answers: "", id: "" };
    return data;
  }
  if (response.status === 429) throw new Error("Too many tries. Wait a minute and send it again.");
  const problem = await response.json().catch(() => ({}));
  if (response.status === 422 && problem.detail) throw new Error(problem.detail, { cause: problem });
  throw new Error(offline);
}

// Returns the stored result, or null after showing the reason under the form.
export async function saveReply(form, answers, send = postReply) {
  const button = form.querySelector("[type=submit]");
  let note = form.querySelector("[data-save-error]");
  if (!note) {
    note = document.createElement("p");
    note.setAttribute("role", "alert");
    note.style.flexBasis = "100%";
    form.append(note);
  }
  note.dataset.saveError = "";
  note.textContent = "";
  button.disabled = true;
  try {
    return await send(answers);
  } catch (error) {
    note.dataset.saveError = error.cause?.code ?? "";
    note.textContent = error.message;
    return null;
  } finally {
    button.disabled = false;
  }
}

// Tells visitors to this example that the form is live. Before using it for a real site, delete
// the <example-notice> element from the form.
customElements.define(
  "example-notice",
  class extends HTMLElement {
    connectedCallback() {
      this.style.cssText = "display: block; margin-block: 8px; flex-basis: 100%; grid-column: 1 / -1; font-size: 14px; line-height: 1.45";
      this.textContent = "This is an example site. What you enter is saved, so don't use real details.";
    }
  },
);
