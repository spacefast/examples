// Small wireframes pinned to a few cards, drawn in the card's own ink.
const SKETCHES = {
  streak: {
    alt: "Wireframe of a week of seven days with Thursday frozen, above a confirm sheet",
    draw: (
      <>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={27 + i * 25} cy="30" r="8.500" className={i < 3 ? "fill" : i === 3 ? "active" : ""} />
        ))}
        <path d="M102 24v12M96.800 27l10.400 6M107.200 27l-10.400 6" className="on-active" />
        <path d="M12 58h180v34H12z" className="paper" />
        <path d="M24 70h62M24 80h42" />
        <path d="M142 68h38v14h-38z" className="fill" />
      </>
    ),
  },
  review: {
    alt: "Wireframe of a weekly review screen: a bar for each day and two figures",
    draw: (
      <>
        <path d="M16 82h112" />
        {[24, 38, 30, 52, 44, 58, 20].map((h, i) => (
          <rect key={i} x={18 + i * 16} y={82 - h} width="10" height={h} className={i === 5 ? "active" : "fill"} />
        ))}
        <path d="M144 22h46v26h-46zM144 56h46v26h-46z" className="paper" />
        <path d="M152 32h16M152 40h26M152 66h22M152 74h14" />
      </>
    ),
  },
  referral: {
    alt: "Wireframe of two phones joined by an invite link",
    draw: (
      <>
        <path d="M26 12h44v80H26zM134 12h44v80h-44z" className="paper" />
        <path d="M34 24h22M34 32h28M142 24h22M142 32h28" />
        <path d="M34 72h28v10H34z" className="active" />
        <path d="M142 72h28v10h-28z" className="fill" />
        <path d="M70 77c22 0 18-28 64-28" className="dash" />
      </>
    ),
  },
};

// Boards saved before the wireframes hold a photo address that ends in the name.
export const sketchOf = (cover) =>
  Object.keys(SKETCHES).find((name) => cover === name || cover?.includes(`tasklane-${name}/`));

export default function Sketch({ cover }) {
  const name = sketchOf(cover);
  if (!name) return cover ? <img className="cover" src={cover} alt="" loading="lazy" /> : null;
  return (
    <svg className="sketch" viewBox="0 0 204 104" role="img" aria-label={SKETCHES[name].alt}>
      {SKETCHES[name].draw}
    </svg>
  );
}
