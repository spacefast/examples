import { LoginForm } from "spacepress/app";
import "./login.css";

export const metadata = { title: "Sign in to Tandem" };

export default function Login() {
  return (
    <main className="sign-in">
      <header>
        <h1>Sign in to Tandem</h1>
        <p>Ask the workshop a question or check a repair request.</p>
      </header>
      <LoginForm submitLabel="Sign in" />
      <a href="/guide/">Workspace guide</a>
    </main>
  );
}
