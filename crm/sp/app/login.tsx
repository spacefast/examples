import { LoginForm } from "spacepress/app";
import "./login.css";

export const metadata = { title: "Sign in to Orbit CRM" };

export default function Login() {
  return (
    <main className="sign-in">
      <header>
        <h1>Sign in to Orbit CRM</h1>
        <p>Open your sales pipeline and pick up the next conversation.</p>
      </header>
      <LoginForm submitLabel="Sign in" />
      <a href="/guide/">Workspace guide</a>
    </main>
  );
}
