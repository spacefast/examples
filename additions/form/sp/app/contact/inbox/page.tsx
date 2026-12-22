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
    <section style={{ maxWidth: "36rem", margin: "0 auto", padding: "2rem 1.25rem" }}>
      <h1>Contact messages</h1>
      {review.error && <p role="alert">{review.error.message}</p>}
      <Live id="contact-messages">
        {messages.length === 0 && <p>No new messages.</p>}
        {messages.map((row) => (
          <article key={row.id} style={{ padding: "1rem 0", borderTop: "1px solid" }}>
            <h2>{row.name}</h2>
            <p><a href={`mailto:${row.email}`}>{row.email}</a></p>
            <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{row.message}</p>
            <form action={reviewContactMessage}>
              <input type="hidden" name="id" value={row.id} />
              <button type="submit" style={{ padding: "0.6rem 1.25rem", font: "inherit" }}>Mark reviewed</button>
            </form>
          </article>
        ))}
      </Live>
    </section>
  );
}
