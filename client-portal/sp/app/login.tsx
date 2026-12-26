import { LoginForm } from "spacepress/app";
import "./login.css";

export const metadata = { title: "Sign in to Proofroom" };

export default function Login() {
  return (
    <main className="sign-in">
      <header>
        <h1>Sign in to Proofroom</h1>
        <p>Review private artwork and share feedback with your team.</p>
      </header>
      <LoginForm submitLabel="Sign in" />
      <a href="/guide/">Workspace guide</a>
    </main>
  );
}
