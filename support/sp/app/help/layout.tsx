import { Link, type LayoutProps } from "spacepress/app";
import "./help.css";

export const template = "blank";

export default function Handbook({ children }: LayoutProps) {
  return (
    <main className="workshop-help">
      <nav aria-label="Workshop">
        <Link href="/help" className="help-brand">Tandem</Link>
        <a href="/">Your requests</a>
      </nav>
      {children}
    </main>
  );
}
