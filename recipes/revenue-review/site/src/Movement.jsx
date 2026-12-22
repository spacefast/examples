import React from "react";
import { months, mrrMovement } from "./data.js";

const SERIES = [
  ["new", "New"],
  ["expansion", "Expansion"],
  ["contraction", "Contraction"],
  ["churned", "Churned"],
];
const TOP = 40;
const LOW = -10;
const y = (v) => ((TOP - v) / (TOP - LOW)) * 100;
const net = months.map((_, i) => SERIES.reduce((sum, [key]) => sum + mrrMovement[key][i], 0) / 1000);
const figure = (k) => (k < 0 ? `−${-k}` : `${k}`);

/** Monthly bars with their own ledger underneath, one column per month. */
export function Movement({ quarter, showNet }) {
  const live = (i) => quarter < 0 || Math.floor(i / 3) === quarter;
  return (
    <div className="scroller" tabIndex={0} role="region" aria-label="Monthly MRR movement, in thousands of dollars">
      <table className="movement">
        <thead>
          <tr className="columns" aria-hidden="true">
            <td><span style={{ top: `${y(30)}%` }}>+$30K</span><span style={{ top: `${y(0)}%` }}>$0</span></td>
            {months.map((m, i) => {
              const [a, b, c, d] = SERIES.map(([key]) => mrrMovement[key][i] / 1000);
              return (
                <td key={m} className={live(i) ? "" : "dim"}>
                  <div className="stack">
                    <i className="s-expansion" style={{ top: `${y(a + b)}%`, height: `${y(a) - y(a + b)}%` }} />
                    <i className="s-new" style={{ top: `${y(a)}%`, height: `${y(0) - y(a)}%` }} />
                    <i className="s-contraction" style={{ top: `${y(0)}%`, height: `${y(c) - y(0)}%` }} />
                    <i className="s-churned" style={{ top: `${y(c)}%`, height: `${y(c + d) - y(c)}%` }} />
                    {showNet && <b style={{ top: `${y(net[i])}%` }} />}
                  </div>
                </td>
              );
            })}
          </tr>
          <tr><th scope="col">$K MRR</th>{months.map((m, i) => <th scope="col" key={m} className={live(i) ? "" : "dim"}>{m}</th>)}</tr>
        </thead>
        <tbody>
          {SERIES.map(([key, label]) => (
            <tr key={key}>
              <th scope="row"><i className={`key s-${key}`} />{label}</th>
              {mrrMovement[key].map((v, i) => <td key={i} className={live(i) ? "" : "dim"}>{figure(v / 1000)}</td>)}
            </tr>
          ))}
          <tr className="sum">
            <th scope="row"><i className="key s-net" />Net new</th>
            {net.map((v, i) => <td key={i} className={live(i) ? "" : "dim"}>{figure(v)}</td>)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
