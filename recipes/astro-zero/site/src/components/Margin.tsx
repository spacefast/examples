import { useEffect, useRef, useState } from "preact/hooks";
import "../lib/example-notice.js";
import { bodyMax, nameMax, reactionNames } from "../../sp/shared";
import { postComment, setReaction, watchThread, type Thread } from "../margin";

const nameKey = "marginalia:name";
const glyphs: Record<string, string> = { clap: "👏", wow: "🤯", melt: "🫠", fire: "🔥" };

function formatWhen(iso: string): string {
  const date = new Date(iso);
  const minutes = Math.round((Date.now() - date.valueOf()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)}h ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function Skeleton() {
  return (
    <ul class="skeleton" aria-hidden="true">
      {[0, 1].map((row) => (
        <li class="note" key={row}>
          <span />
          <span />
          <span />
        </li>
      ))}
    </ul>
  );
}

export default function Margin({ post }: { post: string }) {
  const [thread, setThread] = useState<Thread>();
  const [offline, setOffline] = useState(false);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [reacting, setReacting] = useState(false);
  const [postError, setPostError] = useState("");
  const [reactError, setReactError] = useState("");
  const watcher = useRef<ReturnType<typeof watchThread>>();
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      setName(localStorage.getItem(nameKey) ?? "");
    } catch {
      // The name field starts empty without storage.
    }
    watcher.current = watchThread(
      post,
      (next) => {
        setThread(next);
        setOffline(false);
      },
      () => setOffline(true),
    );
    return () => watcher.current?.stop();
  }, [post]);

  async function onSubmit(event: Event) {
    event.preventDefault();
    if (posting) return;
    setPosting(true);
    setPostError("");
    try {
      await postComment({ post, name: name.trim(), body: body.trim() });
      setBody("");
      try {
        localStorage.setItem(nameKey, name.trim());
      } catch {
        // The comment is saved. Only the remembered name is lost.
      }
      await watcher.current?.refresh();
      bodyRef.current?.focus();
    } catch (error) {
      setPostError(error instanceof Error ? error.message : String(error));
    } finally {
      setPosting(false);
    }
  }

  async function toggle(reaction: string, on: boolean) {
    if (reacting) return;
    setReacting(true);
    setReactError("");
    try {
      await setReaction(post, reaction, on);
      await watcher.current?.refresh();
    } catch (error) {
      setReactError(error instanceof Error ? error.message : String(error));
    } finally {
      setReacting(false);
    }
  }

  const remaining = bodyMax - body.length;
  // Newest first, so a note lands right under the form that sent it.
  const notes = [...(thread?.comments ?? [])].reverse();
  // The four buttons keep their places while the counts load.
  const tallies = thread?.reactions ?? reactionNames.map((name) => ({ name, count: 0, mine: false }));
  return (
    <>
      <fieldset class="reactions" disabled={!thread}>
        <legend class="visually-hidden">React to this post</legend>
        {tallies.map((tally) => (
          <button
            key={tally.name}
            type="button"
            class="reaction"
            aria-pressed={tally.mine}
            aria-label={`${tally.name}, ${tally.count} ${tally.count === 1 ? "reader" : "readers"}`}
            onClick={() => void toggle(tally.name, !tally.mine)}
          >
            <span class="glyph" aria-hidden="true">
              {glyphs[tally.name]}
            </span>
            <span class="tally">{thread ? tally.count : "\u00a0"}</span>
          </button>
        ))}
        {reactError && (
          <p class="reply-error" role="alert">
            {reactError}
          </p>
        )}
      </fieldset>

      <form class="reply" onSubmit={(event) => void onSubmit(event)}>
        <label for="reply-body">Leave a comment</label>
        <textarea
          id="reply-body"
          name="body"
          ref={bodyRef}
          rows={3}
          maxLength={bodyMax}
          placeholder="Write a note"
          readOnly={posting}
          value={body}
          onInput={(event) => setBody(event.currentTarget.value)}
        />
        <label for="reply-name">Name (optional)</label>
        <input
          id="reply-name"
          name="name"
          type="text"
          autocomplete="nickname"
          maxLength={nameMax}
          placeholder="Anonymous"
          value={name}
          onInput={(event) => setName(event.currentTarget.value)}
        />
        <example-notice />
        <div class="reply-actions">
          <button class="post-button" type="submit" disabled={!body.trim() || posting}>
            {posting ? "Posting…" : "Post comment"}
          </button>
          <span class="counter" data-over={remaining < 60}>
            {remaining} characters left
          </span>
        </div>
        {postError && (
          <p class="reply-error" role="alert">
            {postError}
          </p>
        )}
      </form>

      {/* This region stays mounted, so screen readers announce comments as they arrive. */}
      <div class="notes" aria-live="polite">
        {offline && (
          <p class="thread-state">
            {thread
              ? "Can't check for new comments right now. Still trying."
              : "The comments won't load right now. Still trying."}
          </p>
        )}
        {!thread && !offline && <Skeleton />}
        {thread && notes.length === 0 && <p class="thread-state">No notes in the margin yet. Leave the first one.</p>}
        {thread && thread.total > notes.length && (
          <p class="thread-state">
            Showing the newest {notes.length} of {thread.total} comments.
          </p>
        )}
        {notes.length > 0 && (
          <ul class="thread">
            {notes.map((comment) => (
              <li class={comment.mine ? "note note--mine" : "note"} key={comment.id}>
                <p class="note-body">
                  <span>{comment.body}</span>
                </p>
                <p class="note-by">
                  {comment.name}, <time datetime={comment.createdAt}>{formatWhen(comment.createdAt)}</time>
                  {comment.mine && <strong>Your note</strong>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p class="identity">
        Guest commenting, no account required. Comments are public. This browser
        remembers which notes and reactions are yours.
      </p>
    </>
  );
}
