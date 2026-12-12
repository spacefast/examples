import type { LayoutProps } from "spacepress/app";
import "./journal.css";

export const template = "blank";

export default function Journal({ children }: LayoutProps) {
  return (
    <div className="journal">
      <nav aria-label="Journal">
        <a className="title" href="/">
          Field Notes
        </a>
        <a href="/api/notes">Walks as JSON</a>
      </nav>
      {children}
      <footer>Watch the tide from dry land. Leave shells and wildlife where you find them.</footer>
    </div>
  );
}
