import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main id="main" className="notfound">
      <h1>Trail page not found</h1>
      <p>
        That route is not in this guide. Head back to the index to pick one of the six trails.
      </p>
      <Link className="button" href="/#trails">
        All trails
      </Link>
      <svg viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">
        <path className="land" d="M0 150 160 90 300 120 440 40 560 100V220H0Z" />
        <path className="ridge" d="M0 150 160 90 300 120 440 40 560 100" />
        <path className="lost" d="M560 100 660 150 790 90 900 140 1000 110" />
      </svg>
    </main>
  );
}
