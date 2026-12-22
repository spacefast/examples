import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Signal Desk", template: "%s - Signal Desk" },
  description: "Server-rendered requests, session cookies, and API routes.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Azeret+Mono:wght@400..600&family=Work+Sans:wght@400..600&display=swap"
        />
      </head>
      <body>
        <header className="site-header">
          <a className="brand" href="/">
            Signal Desk
          </a>
          <nav aria-label="Primary navigation">
            <a href="/">Dispatch</a>
            <a href="/notes/runtime-boundaries">Field note</a>
            <a href="/api/pulse">API</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <span>Signal Desk</span>
        </footer>
      </body>
    </html>
  );
}
