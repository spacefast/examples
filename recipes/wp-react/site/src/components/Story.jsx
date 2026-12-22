import { useEffect, useRef, useState } from "react";
import { fetchPost } from "../api.js";
import { SITE_TITLE } from "../config.js";
import { useAsync } from "../hooks.js";
import { ErrorState, Link, formatDate } from "./common.jsx";

export function Story({ id, known, waiting, opened, onProgress }) {
  return (
    <>
      {opened && <Link to="/" className="back">Back to queue</Link>}
      {known ? (
        <Article post={known} opened={opened} onProgress={onProgress} />
      ) : id !== undefined ? (
        <Fetched id={id} opened={opened} onProgress={onProgress} />
      ) : waiting ? (
        <ArticleSkeleton />
      ) : (
        <p className="unselected">Select a story from the queue to read it here.</p>
      )}
    </>
  );
}

// A story opened by its address may not be in the queue.
function Fetched({ id, ...rest }) {
  const { status, data, error, retry } = useAsync((signal) => fetchPost(id, signal), [id]);
  if (status === "loading") return <ArticleSkeleton />;
  if (status === "error") return <ErrorState error={error} onRetry={retry} />;
  return <Article post={data} {...rest} />;
}

function Article({ post, opened, onProgress }) {
  const Title = opened ? "h1" : "h2";
  const article = useRef(null);
  const image = post.featuredImage;

  // Keep the document title in step for tabs and shared links.
  useEffect(() => {
    if (!opened) return;
    document.title = `${post.title} | ${SITE_TITLE}`;
    return () => {
      document.title = SITE_TITLE;
    };
  }, [post, opened]);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = article.current?.getBoundingClientRect();
        // Hidden on a phone while the queue is showing.
        if (box?.height) onProgress(post.id, (window.innerHeight - box.top) / box.height);
      });
    };
    // The newest story is open on arrival. It only counts once the reader scrolls it.
    if (opened) measure();
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
    };
  }, [post, opened, onProgress]);

  return (
    <article className="story" ref={article}>
      <Title className="story-title">{post.title}</Title>
      <p className="story-by">
        {post.author?.name && <>By {post.author.name}, </>}
        <time dateTime={post.date}>{formatDate(post.date)}</time>. {post.readingMinutes} min read.
        {post.categories.length > 0 && <> Filed under <span dangerouslySetInnerHTML={{ __html: post.categories.join(", ") }} />.</>}
      </p>

      {image?.src && !opensWith(post.contentHtml, image.src) && <Picture image={image} />}

      {/* Content is sanitized in api.js before it ever reaches the DOM. */}
      <div
        className="prose"
        dangerouslySetInnerHTML={{ __html: post.contentHtml || "<p>No content available for this story.</p>" }}
      />

      <footer className="story-foot">
        {post.author?.description && (
          <p>
            <strong>{post.author.name}</strong> {post.author.description}
          </p>
        )}
        {post.link && (
          <a href={post.link} target="_blank" rel="noreferrer noopener">
            Read original
          </a>
        )}
      </footer>
    </article>
  );
}

// WordPress often repeats the featured image at the top of the story.
function opensWith(html, src) {
  const file = src.split("/").pop().replace(/(-scaled)?(-\d+x\d+)?\.\w+(\?.*)?$/, "");
  return file !== "" && html.slice(0, 3000).includes(file);
}

// Holds the picture's shape while it loads, and leaves if it can't.
function Picture({ image }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return (
    <figure className="picture">
      <img src={image.src} alt={image.alt} width={image.width} height={image.height} onError={() => setBroken(true)} />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

function ArticleSkeleton() {
  return (
    <div className="story" role="status">
      <span className="sr-only">Loading story</span>
      <div aria-hidden="true">
        <span className="sk sk-title" />
        <span className="sk sk-title" style={{ width: "60%" }} />
        <span className="sk sk-small" style={{ width: "24rem" }} />
        <span className="sk sk-picture" />
        {["100%", "96%", "99%", "58%"].map((width) => (
          <span className="sk" key={width} style={{ width }} />
        ))}
      </div>
    </div>
  );
}
