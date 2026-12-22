import { useState } from "react";
import Modal from "./Modal.jsx";
import Ribbon from "./Ribbon.jsx";
import MonthCalendar from "./MonthCalendar.jsx";
import { ink } from "../lib/color.js";
import { currentStreak, longestStreak, completionRate, countDone, targetLabel } from "../lib/stats.js";
import { shortDate } from "../lib/date.js";

export default function HabitDetail({ habit, weekStart, todayKey, onClose, onToggleDay, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [picked, setPicked] = useState(null); // null follows today
  const day = picked ?? todayKey;
  const describe = (key) => `${shortDate(key)}: ${habit.done[key] ? "done" : "not done"}`;
  const days = (n) => `${n} ${n === 1 ? "day" : "days"}`;

  return (
    <Modal title={`${habit.emoji || ""} ${habit.name}`.trim()} onClose={onClose} style={ink(habit.color)}>
      <dl className="facts">
        <div><dt>Frequency</dt><dd>{targetLabel(habit)}</dd></div>
        <div><dt>Current streak</dt><dd>{days(currentStreak(habit))}</dd></div>
        <div><dt>Longest streak</dt><dd>{days(longestStreak(habit))}</dd></div>
        <div><dt>30-day rate</dt><dd>{Math.round(completionRate(habit) * 100)}%</dd></div>
        <div><dt>Total done</dt><dd>{days(countDone(habit))}</dd></div>
      </dl>

      <section>
        <h3>Past 365 days</h3>
        <p>Select any day to check or uncheck it.</p>
        <Ribbon
          habits={[habit]}
          todayKey={todayKey}
          selected={day}
          onSelect={(key) => setPicked(key === todayKey ? null : key)}
          onPress={onToggleDay}
          describe={describe}
          label={`${habit.name}, past 365 days`}
        />
      </section>

      <section>
        <h3>Calendar</h3>
        <MonthCalendar habit={habit} weekStart={weekStart} onToggleDay={onToggleDay} />
      </section>

      <footer className="modal__foot">
        <button className="btn" onClick={onEdit}>Edit habit</button>
        {confirmDelete ? (
          <span className="confirm" role="alert">
            Delete this habit?
            <button className="btn btn--danger" onClick={onDelete}>Delete habit</button>
            <button className="btn" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </span>
        ) : (
          <button className="btn" onClick={() => setConfirmDelete(true)}>Delete habit</button>
        )}
      </footer>
    </Modal>
  );
}
