import { useState } from "react";
import { dateLabel, number, signed, type report } from "./energy.ts";

export default function Trend({ daily }: Pick<ReturnType<typeof report>, "daily">) {
  const [index, setIndex] = useState(daily.length - 1);
  const day = daily[index];
  const extent = Math.max(1, ...daily.map((row) => Math.abs(row.balance)));
  return (
    <section className="trend" aria-label="Daily balance">
      <h2>Daily balance</h2>
      <p>Choose a day to inspect its readings.</p>
      <div className="bars" aria-hidden="true">
        {daily.map(({ date, balance }, i) => (
          <span
            key={date}
            data-selected={i === index}
            data-deficit={balance < 0}
            style={{ height: Math.max(1, (Math.abs(balance) / extent) * 49) + "%" }}
          />
        ))}
      </div>
      <input
        type="range"
        min="0"
        max={daily.length - 1}
        value={index}
        aria-label="Reading date"
        aria-valuetext={dateLabel(day.date)}
        onChange={(event) => setIndex(event.target.valueAsNumber)}
      />
      <output>
        <strong>{dateLabel(day.date)}</strong>
        <span>Generated {number(day.generation)} kWh</span>
        <span>Used {number(day.demand)} kWh</span>
        <b>Net {signed(day.balance)} kWh</b>
      </output>
    </section>
  );
}
