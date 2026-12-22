import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Unfurl: Preview link cards",
    template: "%s | Unfurl",
  },
  description:
    "Paste a URL to fetch its Open Graph and Twitter Card metadata and preview how chat apps display it.",
  openGraph: {
    title: "Unfurl: Preview link cards",
    description:
      "Paste a URL to fetch its Open Graph and Twitter Card metadata and preview how chat apps display it.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="glow" aria-hidden="true" />
        <header className="masthead">
          <a className="wordmark" href="/">
            Unfurl
          </a>
        </header>
        {children}
        <footer className="footer">
          <p>
            Fetches Open Graph, Twitter Card, and HTML title tags server-side. Private and
            link-local addresses are blocked.
          </p>
          <p className="footer-links">
            <a href="/api/unfurl?url=https://spacefast.com">Try the JSON API</a>
          </p>
        </footer>
        {/* Shared Spacefast badge. Must stay the last thing in the body. */}
        <script src="https://spacefast.com/badge.js" data-example="unfurl"></script>
      </body>
    </html>
  );
}
