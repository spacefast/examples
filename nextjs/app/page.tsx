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
          <h1>Server request status</h1>
          <p className="lede" aria-live="polite">
            {returning
              ? "Welcome back. The server received your reader cookie with this request."
              : "Save a session cookie for this browser, then reload to see the server recognize it."}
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
          <h2>Session cookie</h2>
          <p>
            Sets or clears an HTTP-only cookie named <code>signal-reader</code>. The home page
            checks it on every visit.
          </p>
        </article>
        <article>
          <h2>
            JSON at <code>/api/pulse</code>
          </h2>
          <p>Returns the current host and server timestamp as JSON.</p>
          <a href="/api/pulse">Open /api/pulse</a>
        </article>
        <article>
          <h2>Field notes by slug</h2>
          <p>A short note on choosing which pages to render at request time.</p>
          <a href="/notes/runtime-boundaries">Read field note</a>
        </article>
      </section>
    </>
  );
}
