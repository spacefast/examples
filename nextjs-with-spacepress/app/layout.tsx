import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Screen Club · Audience choice",
  description: "Vote for the next screening at our Friday film club.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <strong>Screen Club</strong>
          <span>Friday at 8 PM · Studio B</span>
        </header>
        <main>
          <p>Audience choice</p>
          <h1>
            What’s playing
            <br />
            this Friday?
          </h1>
          {children}
        </main>
        <footer>Next.js static export · Poll by SpacePress</footer>
      </body>
    </html>
  );
}
