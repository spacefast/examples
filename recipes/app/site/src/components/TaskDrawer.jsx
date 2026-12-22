import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar.jsx";
import Sketch from "./Sketch.jsx";
import { MEMBERS } from "../lib/seed.js";
import { COLUMNS, PRIORITY_ORDER, LABEL_ORDER, PRIORITIES, LABELS } from "../lib/constants.js";
import { newId, localDay, timeAgo, memberById, progressOf } from "../lib/util.js";
import { IconClose, IconTrash, IconCheck } from "./icons.jsx";

export default function TaskDrawer({ task, onClose, onPatch, onDelete }) {
  const [comment, setComment] = useState("");
  const [newSub, setNewSub] = useState("");
  const dialog = useRef(null);
  const title = useRef(null);

  // showModal keeps focus inside and handles Esc.
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    (task.title ? el : title.current).focus();
    return () => el.close();
  }, []);

  const patch = (fields) => onPatch(task.id, fields);
  const prog = progressOf(task);

  const toggleLabel = (id) => {
    const has = task.labels.includes(id);
    patch({
      labels: has ? task.labels.filter((l) => l !== id) : [...task.labels, id],
    });
  };

  const addSub = (e) => {
    e.preventDefault();
    const title = newSub.trim();
    if (!title) return;
    patch({ subtasks: [...task.subtasks, { id: newId("s"), title, done: false }] });
    setNewSub("");
  };
  const toggleSub = (id) =>
    patch({
      subtasks: task.subtasks.map((s) =>
        s.id === id ? { ...s, done: !s.done } : s
      ),
    });
  const removeSub = (id) =>
    patch({ subtasks: task.subtasks.filter((s) => s.id !== id) });

  const addComment = (e) => {
    e.preventDefault();
    const text = comment.trim();
    if (!text) return;
    patch({
      comments: [
        ...task.comments,
        { id: newId("c"), author: "m_dani", text, at: new Date().toISOString() },
      ],
    });
    setComment("");
  };

  return (
    <dialog
      ref={dialog}
      className="drawer"
      tabIndex={-1}
      aria-label={`Task details: ${task.title || "Untitled task"}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer__sheet">
        <header className="drawer__head">
          <fieldset className="place">
            <legend>Status</legend>
            {COLUMNS.map((c) => (
              <label key={c.id}>
                <input
                  type="radio"
                  name="status"
                  value={c.id}
                  checked={task.status === c.id}
                  onChange={() => patch({ status: c.id })}
                />
                <span>{c.name}</span>
              </label>
            ))}
          </fieldset>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <IconClose size={20} />
          </button>
        </header>

        <div className="drawer__body">
          <textarea
            ref={title}
            className="drawer__title"
            value={task.title}
            rows={1}
            onChange={(e) => patch({ title: e.target.value.replace(/\n/g, " ") })}
            aria-label="Task title"
            placeholder="Task title"
          />

          <Sketch cover={task.cover} />

          <div className="props">
            <label className="field">
              <span>Assignee</span>
              <select value={task.assignee || ""} onChange={(e) => patch({ assignee: e.target.value || null })}>
                <option value="">Unassigned</option>
                {MEMBERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Priority</span>
              <select value={task.priority} onChange={(e) => patch({ priority: e.target.value })}>
                {PRIORITY_ORDER.map((id) => (
                  <option key={id} value={id}>{PRIORITIES[id].name}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Due date</span>
              <input
                type="date"
                value={task.due ? localDay(task.due) : ""}
                onChange={(e) =>
                  patch({ due: e.target.value ? new Date(e.target.value + "T12:00:00").toISOString() : null })
                }
              />
            </label>
          </div>

          <fieldset className="checks">
            <legend>Labels</legend>
            {LABEL_ORDER.map((id) => (
              <label key={id}>
                <input type="checkbox" checked={task.labels.includes(id)} onChange={() => toggleLabel(id)} />
                {LABELS[id].name}
              </label>
            ))}
          </fieldset>

          <label className="field">
            <span>Description</span>
            <textarea
              className="grow"
              value={task.description}
              placeholder="Add a description"
              onChange={(e) => patch({ description: e.target.value })}
            />
          </label>

          <section>
            <h2>
              Subtasks
              {prog && <span>{prog.done}/{prog.total}</span>}
            </h2>
            {prog && (
              <div className="steps" aria-hidden="true">
                {task.subtasks.map((s) => (
                  <i key={s.id} className={s.done ? "on" : ""} />
                ))}
              </div>
            )}
            <ul className="subs">
              {task.subtasks.map((s) => (
                <li key={s.id}>
                  <label>
                    <input type="checkbox" checked={s.done} onChange={() => toggleSub(s.id)} />
                    <span className="box"><IconCheck size={15} /></span>
                    <span className="subs__title">{s.title}</span>
                  </label>
                  <button className="icon-btn" onClick={() => removeSub(s.id)} aria-label={`Delete subtask: ${s.title}`}>
                    <IconTrash size={17} />
                  </button>
                </li>
              ))}
            </ul>
            <form className="addline" onSubmit={addSub}>
              <input
                value={newSub}
                onChange={(e) => setNewSub(e.target.value)}
                placeholder="Add a subtask"
                aria-label="New subtask"
              />
              <button className="btn" disabled={!newSub.trim()}>Add</button>
            </form>
          </section>

          <section>
            <h2>
              Activity
              <span>{task.comments.length}</span>
            </h2>
            {task.comments.length === 0 && <p className="quiet">No comments yet.</p>}
            <ul className="comments">
              {task.comments.map((c) => (
                <li key={c.id}>
                  <Avatar id={c.author} />
                  <p>
                    <strong>{memberById(c.author)?.name || "Someone"}</strong> <time dateTime={c.at}>{timeAgo(c.at)}</time>
                    <span>{c.text}</span>
                  </p>
                </li>
              ))}
            </ul>
            <form className="addline" onSubmit={addComment}>
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment"
                aria-label="Add a comment"
              />
              <button className="btn" disabled={!comment.trim()}>Add comment</button>
            </form>
          </section>

          <button className="btn drawer__delete" onClick={() => onDelete(task.id)}>
            <IconTrash size={17} /> Delete task
          </button>
        </div>
      </div>
    </dialog>
  );
}
