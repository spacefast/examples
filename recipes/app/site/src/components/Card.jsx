import Avatar from "./Avatar.jsx";
import Sketch from "./Sketch.jsx";
import { Priority, Labels, Due } from "./Badges.jsx";
import { IconChat, IconChecklist } from "./icons.jsx";
import { progressOf } from "../lib/util.js";

export default function Card({ task, open, onOpen, onNudge, onDragStart, onDragEnd, dragging }) {
  const prog = progressOf(task);
  const comments = task.comments?.length || 0;

  return (
    <article
      className={`card${dragging ? " card--dragging" : ""}${open ? " card--open" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onDragEnd={onDragEnd}
    >
      <Sketch cover={task.cover} />
      <h3>
        <button
          data-task={task.id}
          onClick={() => onOpen(task.id)}
          onKeyDown={(e) => {
            if (!e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
            e.preventDefault();
            onNudge(task, e.key === "ArrowLeft" ? -1 : 1);
          }}
          aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"
        >
          {task.title || "Untitled task"}
        </button>
      </h3>

      <Labels ids={task.labels || []} />

      <div className="card__line">
        <Priority id={task.priority} />
        {prog && (
          <span className="count" title={`${prog.done}/${prog.total} subtasks done`}>
            <IconChecklist size={15} />
            {prog.done}/{prog.total}
          </span>
        )}
        {comments > 0 && (
          <span className="count" title={`${comments} comment${comments > 1 ? "s" : ""}`}>
            <IconChat size={15} />
            {comments}
          </span>
        )}
      </div>

      <div className="card__line card__line--foot">
        <Due task={task} />
        <Avatar id={task.assignee} />
      </div>
    </article>
  );
}
