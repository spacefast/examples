import { useEffect, useRef } from "react";
import { PER_PAGE, SITE_TAGLINE, SITE_TITLE } from "../config.js";
import { ErrorState, Link, formatDate } from "./common.jsx";

export function Queue({ queue, query, onQuery, search, page, onPage, current, opened, progress, theme, onToggleTheme }) {
  const { status, data, error, retry } = queue;
  const Heading = opened ? "h2" : "h1";
  const next = theme === "dark" ? "light" : "dark";
  const top = useRef(null);

  // A new page of stories starts at its first row.
  useEffect(() => {
    top.current.scrollTop = 0;
  }, [page, search]);

  return (
    <aside className="queue" ref={top} aria-label="Reading queue">
      <header className="queue-head">
        <Link to="/" className="brand">{SITE_TITLE}</Link>
        <button type="button" className="theme" onClick={onToggleTheme} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d={theme === "dark" ? "M12 3a9 9 0 0 1 0 18z" : "M12 3a9 9 0 0 0 0 18z"} fill="currentColor" />
          </svg>
        </button>
      </header>
      <p className="tagline">{SITE_TAGLINE}</p>

      <label className="search">
        Search stories
        <input type="search" value={query} onChange={(event) => onQuery(event.target.value)} />
      </label>

      <Heading className="queue-title">Reading queue</Heading>

      {status === "loading" && <QueueSkeleton />}
      {status === "error" && <ErrorState error={error} onRetry={retry} />}
      {status === "success" && data.posts.length === 0 && (
        <div className="state">
          <h3>{search ? `No stories match "${search}"` : "No stories yet"}</h3>
          {search && <p>Try another term or clear the search.</p>}
        </div>
      )}
      {status === "success" && data.posts.length > 0 && (
        <>
          <ol className="rows">
            {data.posts.map((post) => (
              <Row key={post.id} post={post} current={post.id === current} read={progress[post.id] ?? 0} />
            ))}
          </ol>
          {data.totalPages > 1 && (
            <nav className="pager" aria-label="Pages">
              <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>Newer</button>
              <span>Page {page} of {data.totalPages}</span>
              <button type="button" disabled={page >= data.totalPages} onClick={() => onPage(page + 1)}>Older</button>
            </nav>
          )}
        </>
      )}
    </aside>
  );
}

// The bar is as long as the story takes to read, and fills up to where you stopped.
function Row({ post, current, read }) {
  return (
    <li className="row">
      <Link to={`/post/${post.id}`} aria-current={current ? "true" : undefined}>
        <span className="row-title">{post.title}</span>
        <span className="row-by">
          {post.author?.name && `${post.author.name}, `}
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </span>
        <span className="row-time">
          <span className="bar" style={{ width: `${post.readingMinutes * 0.75}rem` }} aria-hidden="true">
            <span style={{ transform: `scaleX(${read})` }} />
          </span>
          <span>{post.readingMinutes} min read{read >= 0.98 && ", finished"}</span>
        </span>
      </Link>
    </li>
  );
}

function QueueSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading stories</span>
      <ol className="rows" aria-hidden="true">
        {Array.from({ length: PER_PAGE }, (_, i) => (
          <li className="row sk-row" key={i}>
            <span className="sk" style={{ width: "92%" }} />
            <span className="sk" style={{ width: ["55%", "38%", "70%"][i % 3] }} />
            <span className="sk sk-small" style={{ width: "64%" }} />
            <span className="sk sk-small" style={{ width: "34%" }} />
          </li>
        ))}
      </ol>
    </div>
  );
}
