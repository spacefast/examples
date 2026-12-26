import { LoginForm } from "spacepress/app";
import "./login.css";

export const metadata = { title: "Sign in to Folio" };

export default function Login() {
  return (
    <main className="sign-in">
      <header>
        <h1>Sign in to Folio</h1>
        <p>Open your ledger to prepare invoices and record payments.</p>
      </header>
      <LoginForm submitLabel="Sign in" />
      <a href="/guide/">Workspace guide</a>
    </main>
  );
}
