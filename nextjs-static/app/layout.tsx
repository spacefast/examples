import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  // Link previews need absolute image addresses. Change this to your own.
  metadataBase: new URL("https://static-essays.space.fast"),
  title: { default: "Edition No. 12", template: "%s - Edition No. 12" },
  description: "Three essays on software tools and legibility.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cabin:wght@400..700&family=Gelasio:wght@400..700&display=swap"
        />
      </head>
      <body>
        <header className="spine">
          <a href="/" className="brand">
            Edition No. 12
          </a>
        </header>
        <div className="page">
          <nav className="site-nav" aria-label="Primary navigation">
            <a href="/">Index</a>
            <a href="/about/">Colophon</a>
          </nav>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
