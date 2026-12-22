import type { Metadata } from "next";

import { UnfurlForm } from "@/components/UnfurlForm";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main">
      <div className="top">
        <h1>Page not found</h1>
        <UnfurlForm />
      </div>
      <section className="failure">
        <p>Paste a link above to preview it.</p>
      </section>
    </main>
  );
}
