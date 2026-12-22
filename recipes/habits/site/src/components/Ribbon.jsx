import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { addDays, fromKey, monthShort, shortDate, toKey } from "../lib/date.js";
import { ink } from "../lib/color.js";
import { wind } from "../lib/ribbon.js";

const DAYS = 365;

// The past year, today first. Each habit is one strand; days in a row are one
// unbroken length. The whole ribbon is a single slider for keyboard and screen readers.
export default function Ribbon({ habits, todayKey, selected, onSelect, onPress, describe, label }) {
  const box = useRef(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState(null);

  useLayoutEffect(() => {
    const el = box.current;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const keys = useMemo(() => {
    const t = fromKey(todayKey);
    return Array.from({ length: DAYS }, (_, i) => toKey(addDays(t, -i)));
  }, [todayKey]);

  const shape = useMemo(
    () => (width ? wind({ width, days: DAYS, strands: habits.length }) : null),
    [width, habits.length]
  );

  const months = useMemo(
    () => keys.flatMap((key, i) => (key.endsWith("-01") && i > 1 ? [{ i, name: monthShort(fromKey(key).getMonth()) }] : [])),
    [keys]
  );

  const runs = (habit, o) => {
    let d = "";
    for (let i = 0; i < DAYS; i += 1) {
      if (!habit.done[keys[i]]) continue;
      const from = i;
      while (i + 1 < DAYS && habit.done[keys[i + 1]]) i += 1;
      d += shape.line(from * shape.day + 0.8, (i + 1) * shape.day - 0.8, o);
    }
    return d;
  };

  const dayUnder = (e) => {
    const rect = box.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let best = null;
    let near = shape.thick / 2 + 13;
    for (let i = 0; i < DAYS; i += 1) {
      const [mx, my] = shape.middle(i);
      const away = Math.hypot(mx - x, my - y);
      if (away < near) [near, best] = [away, i];
    }
    return best;
  };

  const at = Math.max(0, keys.indexOf(selected));
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, PageDown: 30, PageUp: -30, Home: -DAYS, End: DAYS }[e.key];
    if (step) {
      e.preventDefault();
      onSelect(keys[Math.min(DAYS - 1, Math.max(0, at + step))]);
    } else if (onPress && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onPress(keys[at]);
    }
  };

  const mark = (i, className) => (
    <path className={className} d={shape.line(i * shape.day, (i + 1) * shape.day, 0)} strokeWidth={shape.thick + 9} />
  );

  return (
    <div
      ref={box}
      className="ribbon"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={DAYS - 1}
      aria-valuenow={at}
      aria-valuetext={describe(keys[at])}
      onKeyDown={onKeyDown}
      onPointerMove={(e) => e.pointerType === "mouse" && shape && setHover(dayUnder(e))}
      onPointerLeave={() => setHover(null)}
      onClick={(e) => {
        const i = dayUnder(e);
        if (i === null) return;
        onSelect(keys[i]);
        onPress?.(keys[i]);
      }}
    >
      {shape && (
        <svg width={width} height={shape.height} aria-hidden="true">
          {mark(at, "ribbon__at")}
          {(habits.length ? habits : [{ id: "none", done: {} }]).map((h, n) => (
            <g key={h.id} style={ink(h.color)} fill="none" strokeWidth={shape.strand - (habits.length > 1 ? 1.5 : 0)}>
              <path className="ribbon__bare" d={shape.line(0, DAYS * shape.day, shape.offset(n))} />
              <path className="ribbon__ink" d={runs(h, shape.offset(n))} />
            </g>
          ))}
          {months.map(({ i, name }) => {
            const [x, y] = shape.label((i + 0.5) * shape.day);
            return <text key={i} x={x} y={y}>{name}</text>;
          })}
        </svg>
      )}
      {shape && hover !== null && (
        <div
          className="ribbon__tip"
          style={{
            left: Math.min(Math.max(shape.middle(hover)[0], 110), width - 110),
            top: shape.middle(hover)[1] - shape.thick / 2 - 10,
          }}
        >
          {describe(keys[hover])}
        </div>
      )}
    </div>
  );
}

export const daySummary = (habits) => (key) => {
  const done = habits.filter((h) => h.done[key]).length;
  return `${shortDate(key)}: ${done} of ${habits.length} habits completed`;
};
