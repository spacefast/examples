import * as React from "react";

import "../styles/global.css";

export function Layout({ children }) {
  return (
    <>
      <header className="site-header">
        <a className="brand" href="/">Common Ground</a>
        <nav aria-label="Primary navigation">
          <a href="/#places">Places</a>
          <a href="/about/">About</a>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">Common Ground, Portland, Maine</footer>
    </>
  );
}

// Every page sets its language and loads the same type, so each one renders
// this in its Head export.
export function SharedHead() {
  return (
    <>
      <html lang="en" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Epilogue:wght@400..800&display=swap" />
    </>
  );
}
