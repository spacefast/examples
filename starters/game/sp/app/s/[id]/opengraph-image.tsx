import { type ImageProps, notFound } from "spacepress/app";

// The picture a "Beat my score" link shows in a chat, 1200 by 630. Match its
// colors and words to your game. `sf dev` does not draw it: check a preview.
export default async function ScoreCard({ params, db }: ImageProps<"s/[id]">) {
  const score = await db.scores.get(Number(params.id));
  if (!score) notFound();
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, backgroundColor: "#0d1020", color: "#ffffff" }}>
      <span style={{ fontSize: 40, opacity: 0.75 }}>{score.name} scored</span>
      <span style={{ fontSize: 220, fontWeight: 700, lineHeight: 1.05, color: "#ffd23f" }}>{String(score.points)}</span>
      <span style={{ fontSize: 52, fontWeight: 700 }}>Can you beat it?</span>
    </div>
  );
}
