import { useFormState } from "spacepress/app";

import { sendContactMessage } from "../../contact";

// A fresh submission ID per visit keeps this page out of shared caches.
export const access = "anyone";
export const metadata = { title: "Contact" };

// Spacing only. Fonts and colors come from your own styles.
const page = { maxWidth: "36rem", margin: "0 auto", padding: "2rem 1.25rem" };
const stack = { display: "grid", gap: "1rem" };
const field = { boxSizing: "border-box", width: "100%", padding: "0.6rem", font: "inherit" };

export default function Contact() {
  // What the last submit left: errors to show, values to refill, or the result.
  const sent = useFormState(sendContactMessage);
  return (
    <section style={page}>
      <h1>Contact</h1>
      <form action={sendContactMessage} style={stack}>
        <input type="hidden" name="submissionId" value={crypto.randomUUID()} />
        <label>
          Name <input name="name" style={field} required maxLength={120} defaultValue={(sent.error && sent.values.name) || ""} />
        </label>
        <label>
          Email <input name="email" style={field} type="email" required defaultValue={(sent.error && sent.values.email) || ""} />
        </label>
        <label>
          Message{" "}
          <textarea name="message" rows={6} style={field} required maxLength={5000} defaultValue={(sent.error && sent.values.message) || ""} />
        </label>
        <button style={{ justifySelf: "start", padding: "0.6rem 1.25rem", font: "inherit" }}>Send message</button>
      </form>
      {sent.error && (
        <p role="alert">
          {/* The first send was saved, but its reply never arrived and the text has changed since. */}
          {sent.error.code === "idempotency_mismatch"
            ? "Your first message was sent. Send this one too if you still need to."
            : sent.error.message}
        </p>
      )}
      {sent.result && <p role="status">Message sent.</p>}
    </section>
  );
}
