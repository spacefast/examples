import { useLayoutEffect, useRef } from "react";
import Icon from "./Icon.jsx";

export default function Modal({ title, onClose, style, children }) {
  const ref = useRef(null);

  // showModal keeps focus inside and gives it back on close. A layout effect closes
  // the dialog while it is still on the page, which giving focus back needs.
  useLayoutEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      style={style}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal__body">
        <header className="modal__head">
          <h2>{title}</h2>
          <button type="button" className="iconbtn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
