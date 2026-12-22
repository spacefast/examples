import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { OWN_LINK, SITE } from "@/lib/site";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s | Unfurl" },
  description: SITE.description,
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    siteName: "Unfurl",
    type: "website",
    images: [{ url: "/card.png", width: 1200, height: 630, alt: OWN_LINK.imageAlt ?? "" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#e6e8ec" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600&display=swap" />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="masthead">
          <a href="/">Unfurl</a>
        </header>
        {children}
        <footer className="footer">
          <p>
            Fetches Open Graph, Twitter Card, and HTML title tags server-side. Private and
            link-local addresses are blocked.
          </p>
          <p>
            <a href="/api/unfurl?url=https://spacefast.com">Try the JSON API</a>
          </p>
        </footer>
        {/* Shared Spacefast badge. Must stay the last thing in the body. */}
        <script src="https://spacefast.com/badge.js" data-example="unfurl"></script>
      </body>
    </html>
  );
}
