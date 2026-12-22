import React, { useId, useRef } from "react";

/** A row of radio buttons. Arrow keys move it, and dragging along the row scrubs. */
export function Choice({ label, options, value, onChange, className = "" }) {
  const name = useId();
  const dragging = useRef(false);
  const pick = (event) => {
    if (!dragging.current) return;
    const key = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-key]")?.dataset.key;
    if (key && key !== value) onChange(key);
  };
  return (
    <fieldset
      className={`choice ${className}`}
      onPointerDown={() => (dragging.current = true)}
      onPointerMove={pick}
      onPointerUp={() => (dragging.current = false)}
      onPointerLeave={() => (dragging.current = false)}
    >
      <legend className="sr-only">{label}</legend>
      {options.map(([key, text]) => (
        <label key={key} data-key={key}>
          <input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} />
          <span>{text}</span>
        </label>
      ))}
    </fieldset>
  );
}
