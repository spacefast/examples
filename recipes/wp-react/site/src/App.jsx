import { useEffect, useRef, useState } from "react";
import { fetchPosts } from "./api.js";
import { Queue } from "./components/Queue.jsx";
import { Story } from "./components/Story.jsx";
import { useAsync, useDebounced, useHashRoute, useProgress, useTheme } from "./hooks.js";

export default function App() {
  const route = useHashRoute();
  const { theme, toggle } = useTheme();
  const { progress, record } = useProgress();
  const [query, setQuery] = useState("");
  const search = useDebounced(query.trim(), 350);
  const [paging, setPaging] = useState({ search: "", page: 1 });
  // A new search starts again at the first page.
  const page = paging.search === search ? paging.page : 1;
  const queue = useAsync((signal) => fetchPosts({ page, search, signal }), [page, search]);

  // The list already carries whole stories, so opening one from the queue is instant.
  const seen = useRef(new Map());
  for (const post of queue.data?.posts ?? []) seen.current.set(post.id, post);

  const opened = route.name === "post";
  const id = opened ? route.id : queue.data?.posts[0]?.id;

  // Move focus to the story after it's opened, but not on the first load.
  const main = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (!first.current && opened) main.current.focus({ preventScroll: true });
    first.current = false;
  }, [opened, id]);

  return (
    <div className={opened ? "app app--story" : "app"}>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          // The hash belongs to the router, so move focus by hand.
          event.preventDefault();
          main.current.focus();
        }}
      >
        Skip to content
      </a>
      <Queue
        queue={queue}
        query={query}
        onQuery={setQuery}
        search={search}
        page={page}
        onPage={(next) => setPaging({ search, page: next })}
        current={id}
        opened={opened}
        progress={progress}
        theme={theme}
        onToggleTheme={toggle}
      />
      <main id="main" ref={main} tabIndex={-1}>
        <Story
          key={id ?? "none"}
          id={id}
          known={seen.current.get(id)}
          waiting={!opened && queue.status === "loading"}
          opened={opened}
          onProgress={record}
        />
      </main>
    </div>
  );
}
