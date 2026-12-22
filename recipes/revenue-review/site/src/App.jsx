import React, { useState } from "react";
import { atRisk, churnReasons, cohorts, company, kpis, quarters, scenarios, segments, tiers } from "./data.js";
import { date, formatKpi, pct, short, usd } from "./format.js";
import { Bridge } from "./Bridge.jsx";
import { Choice } from "./Choice.jsx";
import { Forecast } from "./Forecast.jsx";
import { Movement } from "./Movement.jsx";

const endingArr = 14_200_000;
const atRiskTotal = atRisk.reduce((sum, r) => sum + r.arr, 0);

function Section({ id, title, sub, aside, children }) {
  return (
    <section id={id}>
      <header>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
        {aside}
      </header>
      <div className="body">{children}</div>
    </section>
  );
}

export default function App() {
  const [period, setPeriod] = useState("year");
  const [split, setSplit] = useState("tier");
  const [showNet, setShowNet] = useState(true);
  const [chosen, setChosen] = useState("base");
  const scenario = scenarios[chosen];
  const mix = split === "tier" ? tiers : segments;

  return (
    <>
      <header className="masthead">
        <p className="company">{company.name}</p>
        <p>{company.confidentiality}</p>
        <h1>{company.fiscalYear} Revenue Review</h1>
        <p>Prepared by {company.preparedBy}, {company.preparedByTitle}. Reviewed {company.reviewedAt}.</p>
      </header>

      <main>
        <section id="bridge" className="lead">
          <div className="lead-head">
            <h2>ARR bridge</h2>
            <Choice
              label="Select fiscal quarter"
              className="scrubber"
              value={period}
              onChange={setPeriod}
              options={[["year", "Full year FY2025"], ...quarters.map((q) => [q.id, q.label])]}
            />
          </div>
          <Bridge period={period} />
        </section>

        <Section id="summary" title="Executive summary" sub={`Period: ${company.period}`}>
          <p className="summary">
            Lumen closed FY2025 at {short(endingArr)} ARR, up 29% year over year. Net revenue retention reached 112% as
            expansion outpaced contraction and churn, and new bookings added $1.88M.
          </p>
          <table className="kpis">
            <thead><tr><th scope="col">Metric</th><th scope="col">FY2025</th><th scope="col">Change</th><th scope="col">Note</th></tr></thead>
            <tbody>
              {kpis.map((k) => (
                <tr key={k.label}>
                  <th scope="row">{k.label}</th>
                  <td className="figure">{formatKpi(k.value, k.format)}</td>
                  <td className="pos">{k.deltaLabel}</td>
                  <td>{k.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section
          id="mrr"
          title="Monthly MRR movement"
          sub="Net change across all 12 months: +$266K MRR."
          aside={
            <label className="check">
              <input type="checkbox" checked={showNet} onChange={(e) => setShowNet(e.target.checked)} />
              Net new line
            </label>
          }
        >
          <Movement quarter={quarters.findIndex((q) => q.id === period)} showNet={showNet} />
        </Section>

        <Section
          id="cohorts"
          title="Cohort retention"
          sub="Percent of starting ARR retained by signup cohort and month."
        >
          <div className="scroller" tabIndex={0} role="region" aria-label="Cohort retention table">
            <table className="cohorts">
              <thead><tr><th scope="col">Cohort</th>{cohorts.map((_, i) => <th scope="col" key={i}>M{i}</th>)}</tr></thead>
              <tbody>
                {cohorts.map((c) => (
                  <tr key={c.label}>
                    <th scope="row">{c.label}</th>
                    {c.values.map((v, i) => (
                      <td key={i} className={v > 100 ? "grew" : v < 100 ? "shrank" : ""} style={{ "--a": Math.min(1, Math.abs(v - 100) / 11) }}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note">
            The 2025-01 cohort sits at 111% after 11 months. The 2025-05 cohort (mostly self-serve SMB signups) sits at
            97% and warrants follow-up.
          </p>
        </Section>

        <Section
          id="breakdown"
          title="Revenue mix"
          sub="$14.2M ending ARR by plan tier or customer segment."
          aside={
            <Choice label="Breakdown dimension" value={split} onChange={setSplit} options={[["tier", "By plan tier"], ["segment", "By segment"]]} />
          }
        >
          <div className="mix-bar" aria-hidden="true">
            {mix.map((r) => <i key={r.label} style={{ flexGrow: r.arr }}><span>{pct(r.arr / endingArr)}</span></i>)}
          </div>
          <table className="mix">
            <thead><tr><th scope="col">{split === "tier" ? "Plan tier" : "Segment"}</th><th scope="col">ARR</th><th scope="col">Share</th><th scope="col">Customers</th><th scope="col">ACV</th></tr></thead>
            <tbody>
              {mix.map((r) => (
                <tr key={r.label}>
                  <th scope="row"><i />{r.label}</th>
                  <td>{short(r.arr)}</td><td>{pct(r.arr / endingArr)}</td><td>{r.customers}</td><td>{usd(r.arr / r.customers)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="note">
            {split === "tier"
              ? "Enterprise and Growth account for 88% of ARR; the 82 Enterprise accounts average $78K ACV."
              : "Mid-Market and Enterprise drive 82% of ARR. SMB is high-volume, low-ACV, and carries most of the account churn."}
          </p>
        </Section>

        <Section id="churn" title="Churn analysis" sub="$1.08M ARR lost to contraction and churn in FY2025.">
          <h3>Stated churn reasons</h3>
          <table className="reasons">
            <tbody>
              {churnReasons.map((r) => (
                <tr key={r.reason}>
                  <th scope="row">{r.reason}</th>
                  <td><i style={{ width: `${(r.share / churnReasons[0].share) * 100}%` }} /></td>
                  <td>{pct(r.share)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Accounts at risk</h3>
          <p>{usd(atRiskTotal)} ARR across {atRisk.length} accounts</p>
          <table className="risk">
            <thead><tr><th scope="col">Account</th><th scope="col">Segment</th><th scope="col">ARR</th><th scope="col">Health</th><th scope="col">Renews</th></tr></thead>
            <tbody>
              {atRisk.map((r) => (
                <tr key={r.account}>
                  <th scope="row">{r.account}<small>{r.reason}</small></th>
                  <td>{r.segment}</td><td>{usd(r.arr)}</td>
                  <td className={r.health < 40 ? "neg" : ""}>{r.health}</td><td>{date(r.renews)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section
          id="forecast"
          title="FY2026 forecast"
          sub="Three scenarios from the $14.2M FY2025 base."
          aside={<Choice label="Forecast scenario" value={chosen} onChange={setChosen} options={Object.entries(scenarios).map(([key, s]) => [key, s.label])} />}
        >
          <div aria-live="polite">
            <p className="target">{short(scenario.endingArr)}<small>{scenario.label} case: ending FY2026 ARR, +{pct(scenario.growth)} YoY</small></p>
            <p className="note">{scenario.blurb}</p>
          </div>
          <Forecast chosen={chosen} />
          <dl className="assumptions">
            {scenario.assumptions.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
        </Section>
      </main>

      <footer>Illustrative figures prepared for internal board review.</footer>
    </>
  );
}
