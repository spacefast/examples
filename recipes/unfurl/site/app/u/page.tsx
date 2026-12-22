import type { Metadata } from "next";

import { CopyJsonUrl } from "@/components/CopyJsonUrl";
import { Previews } from "@/components/Previews";
import { UnfurlForm } from "@/components/UnfurlForm";
import { unfurl, UnfurlError, type UnfurlResult } from "@/lib/unfurl";

/**
 * The SSR proof.
 *
 * Reading `searchParams` already makes this route dynamic; `force-dynamic`
 * says so out loud, because the whole point of the page is that it renders on
 * the server on every request. Curl it and the title, description, and image
 * URL are already in the HTML.
 */
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ url?: string | string[] }>;

const ERROR_TITLES: Record<string, string> = {
  missing_url: "No URL provided",
  invalid_url: "Invalid URL",
  unsupported_scheme: "Unsupported scheme",
  blocked_host: "Blocked host",
  blocked_address: "Blocked address",
  unresolvable_host: "Host not found",
  too_many_redirects: "Too many redirects",
  timeout: "Request timed out",
  upstream_error: "Site returned an error",
  not_html: "Not an HTML page",
  fetch_failed: "Could not reach site",
};

const ERROR_TIPS: Record<string, string> = {
  blocked_host: "Private and internal hosts are blocked.",
  blocked_address: "Private, loopback, and link-local addresses are blocked.",
  unsupported_scheme: "Only http and https URLs are supported.",
  timeout: "Requests time out after 8 seconds. Try again or test another URL.",
  too_many_redirects: "At most 3 redirects are followed, and each hop is validated.",
};

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const target = firstParam((await searchParams).url);
  if (!target) return { title: "Unfurl link" };
  try {
    return { title: `${new URL(target).hostname.replace(/^www\./, "")} preview` };
  } catch {
    return { title: "Unfurl link" };
  }
}

export default async function Result({ searchParams }: { searchParams: SearchParams }) {
  const target = firstParam((await searchParams).url);

  let result: UnfurlResult | null = null;
  let failure: { code: string; message: string } | null = null;

  try {
    result = await unfurl(target);
  } catch (error) {
    failure =
      error instanceof UnfurlError
        ? { code: error.code, message: error.message }
        : { code: "fetch_failed", message: "Could not unfurl that URL." };
  }

  return (
    <main id="main">
      <div className="top">
        <h1>{result ? `Preview for ${result.domain}` : "Could not unfurl link"}</h1>
        <UnfurlForm value={target} />
      </div>

      {result ? (
        <Report result={result} />
      ) : (
        <section className="failure" aria-labelledby="failure">
          <h2 id="failure">{ERROR_TITLES[failure?.code ?? "fetch_failed"] ?? "Could not unfurl link"}</h2>
          <p>{failure?.message}</p>
          {failure && ERROR_TIPS[failure.code] ? <p>{ERROR_TIPS[failure.code]}</p> : null}
        </section>
      )}
    </main>
  );
}

function Report({ result }: { result: UnfurlResult }) {
  const { sources } = result;
  const missing = [
    sources.title === "title" ? "Fallback to <title>" : null,
    sources.description ? null : "No og:description",
    result.image ? null : "No og:image",
  ].filter((badge) => badge !== null);
  const rows = [
    { field: "Title", tag: sources.title === "title" ? "<title>" : sources.title, value: result.title },
    { field: "Description", tag: sources.description, value: result.description },
    { field: "Image", tag: sources.image, value: result.image },
    { field: "Site name", tag: null, value: result.siteName },
    { field: "Twitter card", tag: null, value: result.twitterCard },
    { field: "Theme color", tag: null, value: result.themeColor },
  ].filter((row) => row.value);
  const json = `/api/unfurl?url=${encodeURIComponent(result.url)}`;

  return (
    <>
      <section aria-labelledby="renders">
        <div className="strip">
          <h2 id="renders">How this link renders</h2>
          {result.empty ? null : missing.map((badge) => <span key={badge}>{badge}</span>)}
        </div>
        {result.empty ? (
          <div className="empty">
            <h3>No preview metadata</h3>
            <p>
              <code>{result.domain}</code> returned {result.status}, but no Open Graph tags, Twitter
              Card tags, or title were found. Chat apps show a bare link for this page.
            </p>
          </div>
        ) : null}
        <Previews page={result} />
      </section>

      <div className="details">
        <p className="final">
          <a href={result.finalUrl} rel="noreferrer nofollow ugc" target="_blank">
            {result.finalUrl}
          </a>
        </p>
        {rows.length > 0 ? (
          <dl className="tags">
            {rows.map((row) => (
              <div key={row.field}>
                <dt>
                  {row.field}
                  {row.tag ? <code>{row.tag}</code> : null}
                </dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div className="json">
          <CopyJsonUrl path={json} />
          <details>
            <summary>View raw JSON</summary>
            <pre tabIndex={0}>{JSON.stringify(result, null, 2)}</pre>
          </details>
        </div>
      </div>
    </>
  );
}
