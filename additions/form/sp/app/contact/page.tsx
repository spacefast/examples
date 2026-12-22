import { useFormState } from "spacepress/app";

import { sendContactMessage } from "../../contact";

export const metadata = { title: "Contact" };

export default function Contact() {
  // What the last submit left: errors to show, values to refill, or the result.
  const sent = useFormState(sendContactMessage);
  return (
    <section>
      <h1>Say hello</h1>
      <form action={sendContactMessage}>
        <label>
          Name <input name="name" required maxLength={120} defaultValue={sent.values.name ?? ""} />
        </label>
        <label>
          Email <input name="email" type="email" required defaultValue={sent.values.email ?? ""} />
        </label>
        <label>
          Message{" "}
          <textarea name="message" required maxLength={5000} defaultValue={sent.values.message ?? ""} />
        </label>
        <button>Send</button>
      </form>
      {sent.error && <p role="alert">{sent.error.message}</p>}
      {sent.result && <p role="status">Thanks! Your message is on its way.</p>}
    </section>
  );
}
