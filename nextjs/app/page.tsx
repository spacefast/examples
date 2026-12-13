import { cookies } from "next/headers";

async function toggleReader() {
  "use server";

  const jar = await cookies();
  if (jar.get("signal-reader")?.value === "yes") {
    jar.delete("signal-reader");
  } else {
    jar.set("signal-reader", "yes", { httpOnly: true, sameSite: "lax", path: "/" });
  }
}

export default async function Home() {
  const returning = (await cookies()).get("signal-reader")?.value === "yes";
  const now = new Date();
  const renderedAt = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "long",
    timeZone: "UTC",
  }).format(now);

  return (
    <>
      <section className="hero">
        <div>
          <p className="status">
            <span aria-hidden="true" /> Live dispatch
          </p>
          <p className="stamp">
            Rendered on request
            <br />
            <time dateTime={now.toISOString()}>{renderedAt}</time>
          </p>
        </div>
        <div>
          <p className="eyebrow">Runtime report</p>
          <h1>Signals from the server.</h1>
          <p className="lede" aria-live="polite">
            {returning
              ? "Welcome back. The server received your reader cookie with this request."
              : "Remember this browser for the session, then refresh to see the server recognize you."}
          </p>
          <form action={toggleReader}>
            <button type="submit">
              {returning ? "Forget this browser" : "Remember this browser"}
            </button>
          </form>
        </div>
      </section>
      <section className="grid" aria-label="Current signals">
        <article>
          <p className="eyebrow">01 · Server action</p>
          <h2>Session cookie</h2>
          <p>
            The form sets or clears a session cookie named <code>signal-reader</code>. The home page
            checks it on every visit.
          </p>
        </article>
        <article>
          <p className="eyebrow">02 · Route handler</p>
          <h2>
            JSON at <code>/api/pulse</code>
          </h2>
          <p>Request the current host and the time the server answered.</p>
          <a href="/api/pulse">Open endpoint ↗</a>
        </article>
        <article>
          <p className="eyebrow">03 · Dynamic route</p>
          <h2>Field notes by slug</h2>
          <p>Read a note on choosing which pages to render at request time.</p>
          <a href="/notes/runtime-boundaries">Read the note ↗</a>
        </article>
      </section>
    </>
  );
}
