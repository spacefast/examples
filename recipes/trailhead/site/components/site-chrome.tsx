import Link from "next/link";

export function Masthead() {
  return (
    <header className="masthead">
      <Link className="wordmark" href="/">
        <svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true">
          <path d="M1 21 11 6l6 8 6-12 10 19Z" fill="var(--land)" stroke="var(--forest)" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        Trailhead
      </Link>
      <nav aria-label="Primary">
        <Link href="/#trails">All trails</Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <p>
        Trail conditions and permit systems change quickly. Verify current closures, snow levels,
        and access rules with the land manager before driving to a trailhead.
      </p>
      <p>
        Photography from{" "}
        <a href="https://unsplash.com" rel="noreferrer">
          Unsplash
        </a>
        . Profiles follow published heights at named points; the line between them is simplified.
      </p>
    </footer>
  );
}
