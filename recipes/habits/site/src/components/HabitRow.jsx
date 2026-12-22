import Icon from "./Icon.jsx";
import { ink } from "../lib/color.js";
import { currentStreak, longestStreak, completionRate, targetLabel } from "../lib/stats.js";

const days = (n) => `${n} ${n === 1 ? "day" : "days"}`;

export default function HabitRow({ habit, dayKey, onToggle, onOpen }) {
  const done = !!habit.done[dayKey];
  return (
    <li className="habit" style={ink(habit.color)}>
      <button type="button" className="strand" aria-pressed={done} onClick={onToggle}>
        <span className="strand__ink" aria-hidden="true" />
        {habit.emoji && <span className="strand__emoji" aria-hidden="true">{habit.emoji}</span>}
        <span className="strand__name">{habit.name}</span>
        <span className="strand__target">{targetLabel(habit)}</span>
        <span className="strand__state" aria-hidden="true">
          {done ? <><Icon name="check" /> Done</> : "Mark done"}
        </span>
      </button>
      <dl>
        <div><dt>Current</dt><dd>{days(currentStreak(habit))}</dd></div>
        <div><dt>Longest</dt><dd>{days(longestStreak(habit))}</dd></div>
        <div><dt>30-day</dt><dd>{Math.round(completionRate(habit) * 100)}%</dd></div>
      </dl>
      <button type="button" className="textbtn" onClick={onOpen} aria-label={`Open ${habit.name} details`}>
        Details
      </button>
    </li>
  );
}
