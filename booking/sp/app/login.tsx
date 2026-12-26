import { LoginForm } from "spacepress/app";
import "./login.css";

export const metadata = { title: "Sign in to Stillroom" };

export default function Login() {
  return (
    <main className="sign-in">
      <header>
        <h1>Sign in to Stillroom</h1>
        <p>Reserve a studio session or manage an upcoming booking.</p>
      </header>
      <LoginForm submitLabel="Sign in" />
      <a href="/guide/">Workspace guide</a>
    </main>
  );
}
