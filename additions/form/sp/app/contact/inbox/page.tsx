import { Live, useFormState } from "spacepress/app";
import { db } from "spacepress/server";
import { reviewContactMessage } from "../../../contact";

export const access = "admin";
export const metadata = { title: "Contact messages" };

export default async function ContactInbox() {
  const review = useFormState(reviewContactMessage);
  const messages = await db.contactMessages.list({
    where: { reviewed: false },
    orderBy: { id: "desc" },
    limit: 50,
  });
  return (
    <section>
      <h1>Contact messages</h1>
      {review.error && <p role="alert">{review.error.message}</p>}
      <Live id="contact-messages">
        {messages.length === 0 && <p>No new messages.</p>}
        {messages.map((row) => (
          <article key={row.id}>
            <h2>{row.name}</h2>
            <p><a href={`mailto:${row.email}`}>{row.email}</a></p>
            <p style={{ whiteSpace: "pre-wrap" }}>{row.message}</p>
            <form action={reviewContactMessage}>
              <input type="hidden" name="id" value={row.id} />
              <button type="submit">Mark reviewed</button>
            </form>
          </article>
        ))}
      </Live>
    </section>
  );
}
