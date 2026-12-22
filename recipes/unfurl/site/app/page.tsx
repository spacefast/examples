import { Previews } from "@/components/Previews";
import { UnfurlForm } from "@/components/UnfurlForm";
import { OWN_LINK } from "@/lib/site";

const EXAMPLES = ["https://github.com/vercel/next.js", "https://www.bbc.com/news", "https://spacefast.com"];

/**
 * The landing page. No data fetching and no `searchParams`, so Next prerenders
 * it at build time and Spacefast serves the HTML straight off disk. The form is
 * a plain GET to `/u`, which is the page that does need a server.
 */
export default function Home() {
  return (
    <main id="main">
      <div className="top">
        <h1>Preview how a link unfurls</h1>
        <UnfurlForm examples={EXAMPLES} />
      </div>

      <section aria-labelledby="own">
        <h2 className="strip" id="own">
          How this page&apos;s own link renders
        </h2>
        <Previews page={OWN_LINK} />
      </section>

      <div className="notes">
        <section>
          <h2>Tags read</h2>
          <p>
            Reads Open Graph, Twitter Card, and standard HTML <code>&lt;title&gt;</code> and icon
            tags in the same fallback order chat apps use.
          </p>
        </section>
        <section>
          <h2>JSON endpoint</h2>
          <p>
            Send a GET request to <code>/api/unfurl?url=https://example.com</code> to fetch the
            parsed metadata as JSON.
          </p>
        </section>
        <section>
          <h2>Fetch limits</h2>
          <p>
            Blocks private and link-local addresses, checks up to 3 redirect hops, reads at most
            512 KB, and times out after 8 seconds.
          </p>
        </section>
      </div>
    </main>
  );
}
