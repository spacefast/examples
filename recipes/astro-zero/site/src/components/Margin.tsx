import { useEffect, useRef, useState } from "preact/hooks";
import { bodyMax, nameMax } from "../../sp/shared";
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
        <li key={row}>
          <span class="s1" />
          <span class="s2" />
          <span class="s3" />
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
  const comments = thread?.comments ?? [];
  return (
    <>
      <fieldset class="reactions">
        <legend class="visually-hidden">React to this post</legend>
        {thread?.reactions.map((tally) => (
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
            <span class="tally">{tally.count}</span>
          </button>
        ))}
        {reactError && (
          <p class="reply-error" role="alert">
            {reactError}
          </p>
        )}
      </fieldset>

      {/* This region stays mounted, so screen readers announce comments as they arrive. */}
      <div aria-live="polite">
        {offline && (
          <p class="thread-state">
            {thread
              ? "Can't check for new comments right now. Still trying."
              : "The comments won't load right now. Still trying."}
          </p>
        )}
        {!thread && !offline && <Skeleton />}
        {thread && comments.length === 0 && (
          <p class="thread-state">
            Nothing in the margin yet. Being first is the good slot — everyone reads the top comment.
          </p>
        )}
        {thread && thread.total > comments.length && (
          <p class="thread-state">
            Showing the newest {comments.length} of {thread.total} comments.
          </p>
        )}
        {comments.length > 0 && (
          <ul class="thread">
            {comments.map((comment) => (
              <li class="comment" key={comment.id}>
                <p class="comment-byline">
                  <span class="comment-author">{comment.name}</span>
                  <time datetime={comment.createdAt}>{formatWhen(comment.createdAt)}</time>
                  {comment.mine && <span>you</span>}
                </p>
                <p class="comment-body">{comment.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form class="reply" onSubmit={(event) => void onSubmit(event)}>
        <div class="field">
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
        </div>

        <div class="field">
          <label for="reply-body">Leave a comment</label>
          <textarea
            id="reply-body"
            name="body"
            ref={bodyRef}
            maxLength={bodyMax}
            placeholder="Say the thing."
            readOnly={posting}
            value={body}
            onInput={(event) => setBody(event.currentTarget.value)}
          />
        </div>

        <div class="reply-actions">
          <span class="counter" data-over={remaining < 60}>
            {remaining} characters left
          </span>
          <button class="post-button" type="submit" disabled={!body.trim() || posting}>
            {posting ? "Posting…" : "Post comment"}
          </button>
        </div>

        {postError && (
          <p class="reply-error" role="alert">
            {postError}
          </p>
        )}
      </form>

      <p class="identity">
        You're commenting as a guest, with no account or email. Comments are public. This browser
        remembers which comments and reactions are yours.
      </p>
    </>
  );
}
