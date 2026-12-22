import { createClient } from "spacepress/client";
import { SCHEMA } from "./_generated/client/schema";
import type { Actions, Collections } from "./_generated/client/types";

export type Thread = Actions["thread"]["output"];

const offline = "Could not reach the server. Check your connection and try again.";

// The public threads table holds one changing stamp per post and no reader data.
const space = createClient<{ collections: Pick<Collections, "threads"> }>(SCHEMA, {
  realtime: { pollMs: { min: 2000, max: 5000 } },
});

// A random key stands in for an account. Only this browser and the server ever see it.
let readerKey = "";
function reader() {
  if (readerKey) return readerKey;
  try {
    readerKey = localStorage.getItem("marginalia:reader") ?? crypto.randomUUID();
    localStorage.setItem("marginalia:reader", readerKey);
  } catch {
    // Without storage the key lasts until the page is closed.
    readerKey ||= crypto.randomUUID();
  }
  return readerKey;
}

async function call<Name extends "thread" | "addComment" | "react">(
  name: Name,
  input: Omit<Actions[Name]["input"], "reader">,
): Promise<Actions[Name]["output"]> {
  const response = await fetch(`/wp-json/spacepress/v1/actions/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, reader: reader() }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => {
    throw new Error(offline);
  });
  if (response.status === 429) throw new Error("Too many requests. Wait a minute and try again.");
  const answer = await response.json().catch(() => ({}));
  if (response.ok && "data" in answer) return answer.data;
  throw new Error(response.status === 422 && answer.detail ? answer.detail : offline);
}

// Sending the same comment again reuses its ID, so a lost response never posts twice.
let lastTry = { comment: "", id: "" };

export async function postComment(comment: { post: string; name: string; body: string }) {
  const key = JSON.stringify(comment);
  if (lastTry.comment !== key) lastTry = { comment: key, id: crypto.randomUUID() };
  await call("addComment", { ...comment, submissionId: lastTry.id });
  lastTry = { comment: "", id: "" };
}

export const readThread = (post: string) => call("thread", { post });

export async function setReaction(post: string, name: string, on: boolean) {
  await call("react", { post, name, on });
}

/** Reads the thread now and after every change. `refresh` reads it again on request. */
export function watchThread(
  post: string,
  onThread: (thread: Thread) => void,
  onOffline: () => void,
) {
  let stopped = false;
  let reading: Promise<void> | undefined;
  let again = false;
  let failed = false;
  let retry: ReturnType<typeof setTimeout> | undefined;

  async function read() {
    do {
      again = false;
      clearTimeout(retry);
      try {
        const thread = await readThread(post);
        if (stopped) return;
        onThread(thread);
        // The subscription backs off after errors. Wake it once the server answers.
        if (failed) space.cache.invalidate();
        failed = false;
      } catch {
        if (stopped) return;
        failed = true;
        onOffline();
        retry = setTimeout(() => void refresh(), 5000);
      }
    } while (again);
  }

  function refresh() {
    again = true;
    reading ??= read().finally(() => {
      reading = undefined;
    });
    return reading;
  }

  const unsubscribe = space.threads
    .list({ where: { post } })
    .subscribe(() => void refresh(), () => void refresh());

  return {
    refresh,
    stop() {
      stopped = true;
      clearTimeout(retry);
      unsubscribe();
    },
  };
}
