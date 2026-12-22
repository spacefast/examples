// Sends answers to the saveReply mutation in sp/replies.ts.
// The page adds the submission ID, so it can ask for the receipt if the response is lost.
export async function postReply(answers) {
  const offline = "We couldn't save that. Check your connection and try again.";
  const response = await fetch("/wp-json/spacepress/v1/actions/saveReply", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answers),
    signal: AbortSignal.timeout(15000),
  }).catch(() => {
    throw new Error(offline);
  });
  if (response.ok) return (await response.json()).data;
  if (response.status === 429) throw new Error("Too many tries. Wait a minute and send it again.");
  const problem = await response.json().catch(() => ({}));
  throw new Error(response.status === 422 && problem.detail ? problem.detail : offline);
}

// Runs `send` and returns its result, or null after showing the reason under the form.
export async function saveReply(form, send) {
  const button = form.querySelector("[type=submit]");
  let note = form.querySelector("[data-save-error]");
  if (!note) {
    note = document.createElement("p");
    note.dataset.saveError = "";
    note.setAttribute("role", "alert");
    note.style.flexBasis = "100%";
    form.append(note);
  }
  note.textContent = "";
  button.disabled = true;
  try {
    return await send();
  } catch (error) {
    note.textContent = error.message;
    return null;
  } finally {
    button.disabled = false;
  }
}
