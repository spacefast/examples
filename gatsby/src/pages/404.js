import * as React from "react";

import { SharedHead, Layout } from "../components/layout";
import { StreetMap } from "../components/street-map";

export default function NotFoundPage() {
  return (
    <Layout>
      <div className="guide">
        <div className="harbor">
          <h1>Page not found</h1>
          <a className="button" href="/">Back to the route</a>
        </div>
        <StreetMap route={false} />
      </div>
    </Layout>
  );
}

export const Head = () => <><title>Page not found - Common Ground</title><SharedHead /></>;
