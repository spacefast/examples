import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main id="main" className="shell notfound">
      <h1>Trail page not found</h1>
      <p>
        That route is not in this guide. Head back to the index to pick one of the six trails.
      </p>
      <Link className="button" href="/#trails">
        All trails
      </Link>
    </main>
  );
}
