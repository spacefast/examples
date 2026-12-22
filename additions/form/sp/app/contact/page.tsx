import { useFormState } from "spacepress/app";

import { sendContactMessage } from "../../contact";

// A fresh submission ID per visit keeps this page out of shared caches.
export const access = "anyone";
export const metadata = { title: "Contact" };

export default function Contact() {
  // What the last submit left: errors to show, values to refill, or the result.
  const sent = useFormState(sendContactMessage);
  return (
    <section>
      <h1>Say hello</h1>
      <form action={sendContactMessage}>
        <input type="hidden" name="submissionId" value={crypto.randomUUID()} />
        <label>
          Name <input name="name" required maxLength={120} defaultValue={(sent.error && sent.values.name) || ""} />
        </label>
        <label>
          Email <input name="email" type="email" required defaultValue={(sent.error && sent.values.email) || ""} />
        </label>
        <label>
          Message{" "}
          <textarea name="message" required maxLength={5000} defaultValue={(sent.error && sent.values.message) || ""} />
        </label>
        <button>Send</button>
      </form>
      {sent.error && <p role="alert">{sent.error.message}</p>}
      {sent.result && <p role="status">Thanks! We have your message.</p>}
    </section>
  );
}
