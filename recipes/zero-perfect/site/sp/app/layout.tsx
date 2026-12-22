import type { LayoutProps } from "spacepress/app";
import { home_url, wp_login_url } from "spacepress/server/wp";
import { SignOut } from "../components/SignOut";

export const template = "blank";
export const metadata = {
  title: { default: "Pitch In", template: "%s | Pitch In" },
  links: [
    {
      rel: "stylesheet",
      href: "https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Mukta:wght@400;600;800&display=swap",
    },
    { rel: "stylesheet", href: "/pitch-in.css" },
  ],
};

// Plain links load a full page, which is when a <Live> region starts listening for changes.
export default function Layout({ children, user }: LayoutProps) {
  return (
    <div className="shell">
      <header>
        <a className="brand" href="/">Pitch In</a>
        <nav aria-label="Main">
          <a href="/list/">List</a>
          <a href="/status/">Status</a>
        </nav>
        {user ? (
          <div className="account">
            <span>{user.name}</span>{" "}
            <SignOut />
          </div>
        ) : (
          <p className="account">
            <a href={wp_login_url(home_url("/list/"))}>Sign in</a>
          </p>
        )}
      </header>
      {children}
    </div>
  );
}
