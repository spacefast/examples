import { LoginForm } from "spacepress/app";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <h1>Sign in to Todo</h1>
      <LoginForm />
    </main>
  );
}
