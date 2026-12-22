import * as React from "react";

import { Layout } from "../components/layout";

export default function AboutPage() {
  return (
    <Layout>
      <article className="prose">
        <h1>About Common Ground</h1>
        <p>A short guide to three quiet places in Portland, Maine: a morning bakery, steps by the canal for reading after lunch, and a listening room where records play from start to finish.</p>
        <a href="/">Back to the route</a>
      </article>
    </Layout>
  );
}

export const Head = () => <title>About - Common Ground</title>;
