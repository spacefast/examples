import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Edition No. 12", template: "%s - Edition No. 12" },
  description: "Three essays on software tools and legibility.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <a href="/" className="brand">
            Edition No. 12
          </a>
          <nav aria-label="Primary navigation">
            <a href="/">Index</a>
            <a href="/about/">Colophon</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <span>Edition No. 12</span>
        </footer>
      </body>
    </html>
  );
}
