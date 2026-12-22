import * as React from "react";

import { SharedHead, Layout } from "../components/layout";
import { StreetMap } from "../components/street-map";

export default function AboutPage() {
  return (
    <Layout>
      <div className="guide">
        <article className="harbor">
          <h1>About Common Ground</h1>
          <p>A short guide to three quiet places in Portland, Maine: a morning bakery, steps by the canal for reading after lunch, and a listening room where records play from start to finish.</p>
          <a className="button" href="/">Back to the route</a>
        </article>
        <StreetMap />
      </div>
    </Layout>
  );
}

export const Head = () => <><title>About - Common Ground</title><SharedHead /></>;
