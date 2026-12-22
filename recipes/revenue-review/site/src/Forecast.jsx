import React from "react";
import { forecastQuarters, scenarios } from "./data.js";
import { short } from "./format.js";

const W = 800;
const H = 300;
const x = (i) => 2 + (i / 4) * (W - 10);
const y = (v) => H - 14 - ((v - 14_000_000) / 6_500_000) * (H - 40);
const line = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join("");

/** All three scenarios share the axis; the chosen one is drawn heavy. */
export function Forecast({ chosen }) {
  const { arr, label } = scenarios[chosen];
  return (
    <div className="forecast">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${label} case, from ${short(arr[0])} to ${short(arr[4])}`}>
        <path d={`${line(arr)}L${x(4)} ${H}L${x(0)} ${H}Z`} className="area" />
        {Object.entries(scenarios).map(([key, s]) => key !== chosen && <path key={key} d={line(s.arr)} className="other" />)}
        <path d={line(arr)} className="chosen" />
      </svg>
      <table>
        <thead><tr>{forecastQuarters.map((q) => <th scope="col" key={q}>{q}</th>)}</tr></thead>
        <tbody><tr>{arr.map((v, i) => <td key={i}>{short(v)}</td>)}</tr></tbody>
      </table>
    </div>
  );
}
