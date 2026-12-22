const EXAMPLES = [
  "https://github.com/vercel/next.js",
  "https://www.bbc.com/news",
  "https://spacefast.com",
];

/**
 * The landing page. No data fetching, no `searchParams` — Next prerenders it
 * at build time and Spacefast serves the HTML straight off disk, so the worker
 * never wakes for the front door. The form is a plain GET to `/u`, which is
 * the page that does need a server.
 */
export default function Home() {
  return (
    <main className="page" id="main">
      <section className="hero">
        <h1>Preview how a link unfurls</h1>
        <p className="hero-lede">
          Paste a URL to fetch its Open Graph and Twitter Card tags and preview the card chat apps
          display.
        </p>

        <form className="unfurl-form" action="/u" method="get">
          <label className="skip" htmlFor="url">
            URL to unfurl
          </label>
          <input
            id="url"
            name="url"
            type="text"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            placeholder="https://example.com/article"
            aria-label="URL to unfurl"
            required
          />
          <button type="submit">Unfurl link</button>
        </form>

        <p className="examples">
          <span>Try:</span>
          {EXAMPLES.map((example) => (
            <a key={example} href={`/u?url=${encodeURIComponent(example)}`}>
              {new URL(example).hostname.replace(/^www\./, "")}
            </a>
          ))}
        </p>
      </section>

      <div className="split">
        <article>
          <h2>Tags read</h2>
          <p>
            Reads Open Graph, Twitter Card, and standard HTML <code>&lt;title&gt;</code> and icon
            tags in the same fallback order chat apps use.
          </p>
        </article>
        <article>
          <h2>JSON endpoint</h2>
          <p>
            Send a GET request to <code>/api/unfurl?url=https://example.com</code> to fetch the
            parsed metadata as JSON.
          </p>
        </article>
        <article>
          <h2>Fetch limits</h2>
          <p>
            Blocks private and link-local addresses, checks up to 3 redirect hops, reads at most
            512 KB, and times out after 8 seconds.
          </p>
        </article>
      </div>
    </main>
  );
}
