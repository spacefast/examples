import { LoginForm } from "spacepress/app";
import "./login.css";

export const metadata = { title: "Sign in to Interval" };

export default function Login() {
  return (
    <main className="sign-in">
      <header>
        <h1>Sign in to Interval</h1>
        <p>Check the project timeline and discuss work with your team.</p>
      </header>
      <LoginForm submitLabel="Sign in" />
      <a href="/guide/">Workspace guide</a>
    </main>
  );
}
