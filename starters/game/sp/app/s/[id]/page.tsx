import { notFound } from "spacepress/app";
import { db } from "spacepress/server";

// The page behind a "Beat my score" link. It exists so chats and social
// networks can show the challenge: they read this page and its card.
export const template = "blank";

type Props = { params: { id: string } };

export async function metadata({ params }: Props) {
  const score = await db.scores.get(Number(params.id));
  return score
    ? { title: `Can you beat ${score.points} points?`, description: `${score.name} is daring you. Same level, no sign-in.` }
    : { title: "Challenge" };
}

export default async function Challenge({ params }: Props) {
  const score = await db.scores.get(Number(params.id));
  if (!score) notFound();
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeContent: "center", gap: 18, padding: 24, textAlign: "center", background: "#0d1020", color: "#ffffff", fontFamily: "system-ui, sans-serif" }}>
      <p style={{ margin: 0, fontSize: 20, opacity: 0.75 }}>{score.name} scored</p>
      <h1 style={{ margin: 0, fontSize: 84, lineHeight: 1 }}>{score.points}</h1>
      <p style={{ margin: 0, fontSize: 20, opacity: 0.75 }}>Same level. Your turn.</p>
      <a href={`/?beat=${score.id}`} style={{ justifySelf: "center", padding: "16px 36px", borderRadius: 14, background: "#ffd23f", color: "#0d1020", fontSize: 22, fontWeight: 800, textDecoration: "none" }}>
        Beat it
      </a>
    </main>
  );
}
