import { useEffect, useRef, useState } from "react";
import { levels, photos, photoUrl } from "../data.js";
import Furniture from "./Furniture.jsx";

// Every room with its own photo, in walking order. Previous and Next step through these.
const tour = levels.flatMap((level) =>
  level.rooms.filter((room) => room.photo).map((room) => ({ level: level.id, room: room.name })),
);
const start = { level: "main", room: "Ocean terrace" };
const find = (at) => levels.find((l) => l.id === at.level).rooms.find((r) => r.name === at.room);
const srcSet = (photo) => [640, 1080, 1600, 2200].map((w) => `${photoUrl(photo, w)} ${w}w`).join(", ");

function Photo({ photo, sizes, eager }) {
  const [state, setState] = useState("loading");
  if (state === "failed") return <p className="photo-failed">This photo didn't load. Pick another room or reload the page.</p>;
  return (
    <img
      className={`photo photo--${state}`}
      src={photoUrl(photo, 1600)}
      srcSet={srcSet(photo)}
      sizes={sizes}
      width={photo.w * 400}
      height={photo.h * 400}
      alt={photo.alt}
      fetchPriority={eager ? "high" : undefined}
      onLoad={() => setState("ready")}
      onError={() => setState("failed")}
    />
  );
}

function Plan({ level, at, onPick }) {
  const line = ([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`;
  return (
    <div className="plan" key={level.id}>
      <svg viewBox="0 0 400 310" aria-hidden="true">
        {level.rooms.map(({ name, box: [l, t, r, b], outside }) => (
          <rect
            key={name}
            x={l} y={t} width={r - l} height={b - t}
            className={`floor${outside ? " floor--outside" : ""}${name === at.room ? " is-here" : ""}`}
          />
        ))}
        {level.id === "upper" && <rect x="10" y="104" width="380" height="36" className="floor" />}
        <Furniture level={level.id} />
        {level.rooms.filter((r) => !r.outside).map(({ name, box: [l, t, r, b] }) => (
          <rect key={name} x={l} y={t} width={r - l} height={b - t} className="wall" />
        ))}
        {level.rooms.some((r) => r.outside)
          ? <><path className="shell" d="M10 208V10H390V208Z" /><path className="rail" d="M10 212V300H390V212" /></>
          : <path className="shell" d="M10 10H390V300H10Z" />}
        <path className="door" d={level.doors.map(line).join("")} />
        <path className="glass-gap" d={level.glass.map(line).join("")} />
        <path className="glass" d={level.glass.map(line).join("")} />
      </svg>
      {level.rooms.map(({ name, box: [l, t, r, b], outside }) => (
        <button
          key={name}
          type="button"
          className={`room${outside ? " room--outside" : ""}`}
          aria-label={`Show photo of ${name}`}
          aria-pressed={name === at.room}
          onClick={() => onPick({ level: level.id, room: name })}
          style={{ left: `${l / 4}%`, top: `${t / 3.1}%`, width: `${(r - l) / 4}%`, height: `${(b - t) / 3.1}%` }}
        >
          <span>{name}</span>
        </button>
      ))}
    </div>
  );
}

export default function House() {
  const [at, setAt] = useState(start);
  const [level, setLevel] = useState(start.level);
  const viewer = useRef(null);
  const [full, setFull] = useState(false);

  const room = find(at);
  const key = room.photo ?? room.near;
  const photo = photos[key];
  const levelLabel = levels.find((l) => l.id === at.level).label;

  const go = (next) => {
    setAt(next);
    setLevel(next.level);
  };
  const step = (by) => {
    const now = tour.findIndex((stop) => find(stop).photo === key);
    go(tour[(now + by + tour.length) % tour.length]);
  };
  const onArrow = (event) => {
    if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
    else return;
    event.preventDefault();
  };

  // Load the rest of this level quietly, so a tap on the plan answers at once.
  useEffect(() => {
    const id = setTimeout(() => {
      for (const r of levels.find((l) => l.id === level).rooms) {
        if (r.photo) new Image().src = photoUrl(photos[r.photo], 1080);
      }
    }, 1500);
    return () => clearTimeout(id);
  }, [level]);

  const caption = (
    <>
      <strong>{at.room}</strong>, {levelLabel.toLowerCase()}
      {!room.photo && <small>No separate photo for {at.room}. Showing {photo.caption}.</small>}
    </>
  );

  return (
    <section className="house" aria-label="Floor plan and photos" onKeyDown={onArrow}>
      <figure className="stage">
        <button
          type="button"
          className="stage__open"
          aria-label={`View ${photo.caption} full screen`}
          onClick={() => {
            setFull(true);
            viewer.current.showModal();
          }}
        >
          <Photo key={key} photo={photo} eager sizes="(min-width: 960px) 59vw, 100vw" />
        </button>
        <figcaption>
          <p aria-live="polite">{caption}</p>
          <button type="button" className="step" aria-label="Previous photo" onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" /></svg>
          </button>
          <button type="button" className="step" aria-label="Next photo" onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg>
          </button>
        </figcaption>
      </figure>

      <div className="guide">
        <div className="levels" role="group" aria-label="Floor level">
          {levels.map((l) => (
            <button key={l.id} type="button" aria-pressed={l.id === level} onClick={() => setLevel(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        <Plan level={levels.find((l) => l.id === level)} at={at.level === level ? at : {}} onPick={go} />
        <p className="guide__note">
          Select any room on the plan to view its photograph. Schematic, not to scale.
        </p>
      </div>

      <dialog
        ref={viewer}
        className="viewer"
        aria-label="Photo viewer"
        onClose={() => setFull(false)}
        onClick={(event) => event.target === event.currentTarget && viewer.current.close()}
      >
        {full && <Photo key={key} photo={photo} sizes="100vw" />}
        <div className="viewer__bar">
          <p>{caption}</p>
          <button type="button" className="step" aria-label="Previous photo" onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" /></svg>
          </button>
          <button type="button" className="step" aria-label="Next photo" onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg>
          </button>
          <button type="button" className="step" aria-label="Close photo" onClick={() => viewer.current.close()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>
      </dialog>
    </section>
  );
}
