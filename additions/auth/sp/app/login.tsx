import { LoginForm } from "spacepress/app";

export const metadata = { title: "Sign in" };

// The link uses Sign in with Spacefast. LoginForm is for local accounts.
export default function Login() {
  return (
    <section>
      <h1>Sign in</h1>
      <p>
        <a href="/__spacefast/sign-in?return=/account/">Sign in with Spacefast</a>
      </p>
      <LoginForm />
    </section>
  );
}
