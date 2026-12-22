import { useState } from "react";
import Modal from "./Modal.jsx";
import { resetState } from "../lib/storage.js";

function Choice({ legend, name, value, options, onChange }) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {options.map(([id, label]) => (
        <label key={id}>
          <input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

export default function SettingsModal({ state, onChange, onClose }) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Modal title="Settings" onClose={onClose}>
      <div className="form">
        <label className="field">
          <span>Tracker title</span>
          <input type="text" value={state.title} maxLength={40} onChange={(e) => onChange({ title: e.target.value })} />
        </label>
        <Choice
          legend="Week starts on"
          name="week"
          value={state.weekStart}
          options={[[1, "Monday"], [0, "Sunday"]]}
          onChange={(weekStart) => onChange({ weekStart })}
        />
        <Choice
          legend="Theme"
          name="theme"
          value={state.theme}
          options={[["light", "Light"], ["dark", "Dark"]]}
          onChange={(theme) => onChange({ theme })}
        />
        <section>
          <h3>Data</h3>
          <p>Saved in this browser only. Resetting erases all habits and history.</p>
          {confirmReset ? (
            <span className="confirm">
              <button
                className="btn btn--danger"
                onClick={() => {
                  resetState();
                  window.location.reload();
                }}
              >
                Reset data
              </button>
              <button className="btn" onClick={() => setConfirmReset(false)}>Cancel</button>
            </span>
          ) : (
            <button className="btn" onClick={() => setConfirmReset(true)}>Reset data</button>
          )}
        </section>
        <footer className="modal__foot">
          <button type="button" className="btn btn--main" onClick={onClose}>Done</button>
        </footer>
      </div>
    </Modal>
  );
}
