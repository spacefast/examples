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
          <h1>Pick Friday’s film</h1>
          {children}
        </main>
        <footer>Screen Club · Studio B · Doors open at 7:30 PM</footer>
      </body>
    </html>
  );
}
