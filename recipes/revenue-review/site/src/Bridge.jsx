import React from "react";
import { quarters, startingArr } from "./data.js";
import { short, signed } from "./format.js";

// One axis for the year and every quarter, so a quarter sits where it happened.
const FROM = 10_600_000;
const TO = 15_400_000;
const TICKS = [11, 12, 13, 14, 15];
const at = (value) => ((value - FROM) / (TO - FROM)) * 100;

const PARTS = [
  ["new", "New"],
  ["expansion", "Expansion"],
  ["contraction", "Contraction"],
  ["churned", "Churned"],
];

function bridgeRows(period) {
  const index = quarters.findIndex((q) => q.id === period);
  const included = index < 0 ? quarters : [quarters[index]];
  const net = (q) => PARTS.reduce((sum, [key]) => sum + q[key], 0);
  const start = quarters.slice(0, Math.max(0, index)).reduce((sum, q) => sum + net(q), startingArr);

  let level = start;
  const moves = PARTS.map(([key, label]) => {
    const value = included.reduce((sum, q) => sum + q[key], 0);
    const before = level;
    level += value;
    return { key, label, value, low: Math.min(before, level), high: Math.max(before, level), end: level };
  });
  const opened = index <= 0 ? "Jan 1" : quarters[index - 1].ends;
  return { start, moves, end: level, opened, closed: included.at(-1).ends };
}

export function Bridge({ period }) {
  const { start, moves, end, opened, closed } = bridgeRows(period);
  const gains = moves[0].value + moves[1].value;
  const losses = moves[2].value + moves[3].value;
  return (
    <>
      <table className="bridge">
        <caption className="sr-only">ARR bridge from {short(start)} to {short(end)}</caption>
        <tbody>
          <tr className="total">
            <th scope="row">Starting ARR<small>{opened}</small></th>
            <td className="plot"><i className="balance" style={{ width: `${at(start)}%` }} /><Drop at={start} /></td>
            <td className="amount">{short(start)}</td>
          </tr>
          {moves.map((m) => (
            <tr key={m.key}>
              <th scope="row">{m.label}</th>
              <td className="plot">
                <i className={m.value < 0 ? "loss" : "gain"} style={{ left: `${at(m.low)}%`, width: `${at(m.high) - at(m.low)}%` }} />
                <Drop at={m.end} />
              </td>
              <td className={`amount ${m.value < 0 ? "neg" : "pos"}`}>{signed(m.value)}</td>
            </tr>
          ))}
          <tr className="total">
            <th scope="row">Ending ARR<small>{closed}</small></th>
            <td className="plot"><i className="balance" style={{ width: `${at(end)}%` }} /></td>
            <td className="amount">{short(end)}</td>
          </tr>
          <tr className="axis" aria-hidden="true">
            <td />
            <td className="plot">{TICKS.map((t) => <span key={t} style={{ left: `${at(t * 1_000_000)}%` }}>${t}M</span>)}</td>
            <td />
          </tr>
        </tbody>
      </table>
      <dl className="bridge-sums" aria-live="polite">
        <div><dt>Gross new + expansion</dt><dd className="pos">{signed(gains)}</dd></div>
        <div><dt>Contraction + churn</dt><dd className="neg">{signed(losses)}</dd></div>
        <div><dt>Net change</dt><dd className="pos">{signed(end - start)}</dd></div>
        <div><dt>Gross revenue retention</dt><dd>{((1 + losses / start) * 100).toFixed(1)}%</dd></div>
      </dl>
    </>
  );
}

const Drop = ({ at: value }) => <b className="drop" style={{ left: `${at(value)}%` }} />;
