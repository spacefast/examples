import { useRef, useState } from "react";
import Modal from "./Modal.jsx";
import { PALETTE, ink } from "../lib/color.js";

const EMOJI = ["🏋️", "📚", "🧘", "💧", "🏃", "🥗", "😴", "✍️", "🎸", "🧹", "💸", "🌱", "☀️", "🦷", "📵", "🎯"];

export default function HabitModal({ habit, onSave, onClose }) {
  const [name, setName] = useState(habit?.name || "");
  const [emoji, setEmoji] = useState(habit?.emoji || "");
  const [color, setColor] = useState(habit?.color || "green");
  const [type, setType] = useState(habit?.frequency?.type || "daily");
  const [times, setTimes] = useState(habit?.frequency?.timesPerWeek || 3);
  const [error, setError] = useState("");
  const field = useRef(null);

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Enter a habit name.");
      field.current.focus();
      return;
    }
    const frequency = type === "weekly" ? { type, timesPerWeek: Number(times) } : { type: "daily" };
    onSave({ ...(habit || {}), name: name.trim(), emoji, color, frequency });
  }

  return (
    <Modal title={habit ? "Edit habit" : "New habit"} onClose={onClose} style={ink(color)}>
      <form className="form" onSubmit={submit} noValidate>
        <label className="field">
          <span>Habit name</span>
          <input
            ref={field}
            type="text"
            value={name}
            maxLength={40}
            placeholder="Stretch, journal, walk 20 minutes"
            autoFocus
            aria-invalid={!!error}
            aria-describedby={error ? "name-error" : undefined}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
          />
          {error && <span className="error" id="name-error" role="alert">{error}</span>}
        </label>

        <fieldset className="inks">
          <legend>Ink</legend>
          {PALETTE.map((p) => (
            <label key={p.id} style={ink(p.id)}>
              <input type="radio" name="color" checked={color === p.id} onChange={() => setColor(p.id)} />
              <span className="inks__bar" />
              <span>{p.label}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="choice">
          <legend>Frequency</legend>
          <label>
            <input type="radio" name="freq" checked={type === "daily"} onChange={() => setType("daily")} />
            <span>Every day</span>
          </label>
          <label>
            <input type="radio" name="freq" checked={type === "weekly"} onChange={() => setType("weekly")} />
            <span>Times per week</span>
          </label>
          {type === "weekly" && (
            <select aria-label="Target" value={times} onChange={(e) => setTimes(e.target.value)}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n}× per week</option>
              ))}
            </select>
          )}
        </fieldset>

        <fieldset className="emoji">
          <legend>Icon</legend>
          {["", ...EMOJI].map((e) => (
            <label key={e || "none"}>
              <input type="radio" name="emoji" checked={emoji === e} onChange={() => setEmoji(e)} aria-label={e ? `Icon ${e}` : "No icon"} />
              <span>{e || "None"}</span>
            </label>
          ))}
        </fieldset>

        <footer className="modal__foot">
          <button type="submit" className="btn btn--main">{habit ? "Save habit" : "Add habit"}</button>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
        </footer>
      </form>
    </Modal>
  );
}
