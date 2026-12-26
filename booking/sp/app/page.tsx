import { Link } from "spacepress/app";
import { home_url, wp_login_url } from "spacepress/server/wp";
import type { PageProps } from "./$types";
import { Workspace } from "../components/Workspace";
import "./style.css";
import "./access.css";

export const template = "blank";
export const metadata = { title: "Stillroom · Book a session" };

export default function Home({ user }: PageProps) {
  return (
    <div data-signed-in={user ? "yes" : "no"}>
      <a href="#workspace" className="skip-link">Skip to workspace</a>
      <Link href="/guide/" className="skip-link">Workspace guide</Link>
      <div id="workspace" tabIndex={-1}>
        <Workspace
          user={user ? { id: user.id, role: user.role, name: user.name } : null}
          loginUrl={wp_login_url(home_url("/"))}
        />
      </div>
    </div>
  );
}
