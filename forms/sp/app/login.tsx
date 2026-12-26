import { LoginForm } from "spacepress/app";
import "./login.css";

export const metadata = { title: "Sign in to Fold" };

export default function Login() {
  return (
    <main className="sign-in">
      <header>
        <h1>Sign in to Fold</h1>
        <p>Create a form or review responses from your audience.</p>
      </header>
      <LoginForm submitLabel="Sign in" />
      <a href="/guide/">Workspace guide</a>
    </main>
  );
}
