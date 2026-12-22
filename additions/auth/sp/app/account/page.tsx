import {
  get_current_user_id,
  get_userdata,
  home_url,
  is_user_logged_in,
  wp_login_url,
} from "spacepress/server/wp";
import { redirect } from "spacepress/app";

export const metadata = { title: "Your account" };

// A signed-in page. Visitors who are not signed in go to the sign-in page and come back here.
export default function Account() {
  if (!is_user_logged_in()) redirect(wp_login_url(home_url("/account/")));
  const user = get_userdata(get_current_user_id());
  return (
    <section style={{ maxWidth: "36rem", margin: "0 auto", padding: "2rem 1.25rem" }}>
      <h1>Your account</h1>
      <p>Signed in as {user ? user.display_name : "you"}.</p>
    </section>
  );
}
