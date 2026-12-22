import { useEffect, useRef, useState } from "react";
import Card from "./Card.jsx";
import { COLUMNS } from "../lib/constants.js";
import { IconPlus } from "./icons.jsx";

export default function Board({ tasks, openId, onOpen, onMove, onNudge, onAdd }) {
  const [drag, setDrag] = useState(null); // task being dragged
  const [over, setOver] = useState(null); // lane under it
  const [lane, setLane] = useState(COLUMNS[0].id); // lane in view on a phone
  const wall = useRef(null);

  // Phones show one lane at a time: keep the tabs in step with the swipe.
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setLane(e.target.id.slice(5));
      },
      { root: wall.current, rootMargin: "0px -45% 0px -45%" }
    );
    for (const el of wall.current.children) seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const showLane = (id) => {
    const el = document.getElementById(`lane-${id}`);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    wall.current.scrollTo({ left: el.offsetLeft, behavior: calm ? "auto" : "smooth" });
  };

  const stopDrag = () => {
    setDrag(null);
    setOver(null);
  };

  const inLane = (id) => tasks.filter((t) => t.status === id);

  return (
    <>
      <nav className="lanetabs" aria-label="Status">
        {COLUMNS.map((col) => (
          <button key={col.id} aria-current={lane === col.id || undefined} onClick={() => showLane(col.id)}>
            {col.name} <span>{inLane(col.id).length}</span>
          </button>
        ))}
      </nav>

      <div className={`wall${drag ? " wall--dragging" : ""}`} ref={wall}>
        {COLUMNS.map((col) => {
          const items = inLane(col.id);
          const target = over === col.id && drag && drag.status !== col.id;
          return (
            <section
              key={col.id}
              id={`lane-${col.id}`}
              className={`lane${target ? " lane--over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(col.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOver(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (target) onMove(drag.id, col.id);
                stopDrag();
              }}
              aria-label={`${col.name}, ${items.length} ${items.length === 1 ? "task" : "tasks"}`}
            >
              <header className="lane__head">
                <h2>{col.name}</h2>
                <span className="lane__count">{items.length}</span>
                <button
                  className="icon-btn"
                  onClick={() => onAdd(col.id)}
                  title={`Add task to ${col.name}`}
                  aria-label={`Add task to ${col.name}`}
                >
                  <IconPlus size={20} />
                </button>
              </header>

              <div className="lane__body">
                {target && <div className="slot" />}
                {items.map((task) => (
                  <Card
                    key={task.id}
                    task={task}
                    open={openId === task.id}
                    dragging={drag?.id === task.id}
                    onOpen={onOpen}
                    onNudge={onNudge}
                    onDragStart={(e, t) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", t.id);
                      // let the browser photograph the card before it fades
                      requestAnimationFrame(() => setDrag(t));
                    }}
                    onDragEnd={stopDrag}
                  />
                ))}
                {items.length === 0 && !target && (
                  <button className="lane__empty" onClick={() => onAdd(col.id)}>
                    <IconPlus size={17} /> New task
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
