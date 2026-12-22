import * as React from "react";

import { Layout } from "../components/layout";

export default function NotFoundPage() {
  return (
    <Layout>
      <section className="not-found">
        <h1>Page not found</h1>
        <a className="button" href="/">Back to the route</a>
      </section>
    </Layout>
  );
}

export const Head = () => <title>Page not found - Common Ground</title>;
