import {
  get_current_user_id,
  get_option,
  get_userdata,
  home_url,
  is_user_logged_in,
  wp_login_url,
} from "spacepress/server/wp";
import { Link, type LayoutProps } from "spacepress/app";
import "./todo.css";

export const metadata = () => {
  const title = String(get_option("blogname"));
  return { title: { default: title, template: `%s - ${title}` } };
};

export default function RootLayout({ children }: LayoutProps) {
  const signedIn = is_user_logged_in();
  const account = signedIn ? get_userdata(get_current_user_id()) : false;

  return (
    <div className="sp-shell">
      <header className="sp-topbar">
        <div className="sp-topbar__brand">
          <Link href="/" className="sp-topbar__brand">
            <span className="sp-topbar__mark" aria-hidden="true">
              ✓
            </span>
            <span>{String(get_option("blogname"))}</span>
          </Link>
          <span className="sp-topbar__tagline">{String(get_option("blogdescription"))}</span>
        </div>
        <nav className="sp-topbar__actions" aria-label="Workspace utilities">
          <Link href="/?view=now&layout=list" className="sp-topbar__link sp-topbar__link--desktop">
            List
          </Link>
          <Link href="/?view=all&layout=board" className="sp-topbar__link sp-topbar__link--desktop">
            Board
          </Link>
          <Link href="/?view=team" className="sp-topbar__link sp-topbar__link--desktop">
            Team
          </Link>
          {signedIn && (
            <a href="/wp-admin/new/" className="sp-topbar__link">
              Admin
            </a>
          )}
          {account !== false ? (
            <span className="sp-topbar__user" title={account.user_email}>
              <span className="avatar-badge">{account.display_name.slice(0, 2).toUpperCase()}</span>
              <span className="sp-topbar__link--desktop">{account.display_name}</span>
            </span>
          ) : (
            <a href={wp_login_url(home_url("/"))} className="btn btn--primary btn--xs">
              Sign in
            </a>
          )}
        </nav>
      </header>
      {children}
    </div>
  );
}
