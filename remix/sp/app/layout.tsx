import type { LayoutProps } from "spacepress/app";
import "./style.css";

export const template = "blank";
export const metadata = {
  scripts: [{ src: "/remix.js", strategy: "defer" }],
  title: { default: "Remix with Spacefast", template: "%s · Remix" },
  viewport: "width=device-width, initial-scale=1",
};

export default function Layout({ children }: LayoutProps) {
  return (
    <main>
      <header>
        <a href="/" className="brand">
          <span aria-hidden="true">⑂</span> Remix
        </a>
        <a href="https://spacefast.com/">Spacefast ↗</a>
      </header>
      {children}
    </main>
  );
}
