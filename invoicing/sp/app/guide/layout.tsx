import type { LayoutProps } from "spacepress/app";
import "./guide.css";

export const template = "blank";

export default function Guide({ children }: LayoutProps) {
  return <main className="workspace-guide">{children}</main>;
}
