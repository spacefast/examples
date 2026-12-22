import { useMemo, useState } from "react";
import { property, fmtUSD } from "../data.js";

export default function MortgageCalculator() {
  const [price, setPrice] = useState(property.price);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(6.5);
  const [term, setTerm] = useState(30);

  const result = useMemo(() => {
    const down = (price * downPct) / 100;
    const principal = price - down;
    const monthlyRate = rate / 100 / 12;
    const n = term * 12;
    const piti =
      monthlyRate === 0
        ? principal / n
        : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
    // Rough monthly carrying costs for a CA coastal estate.
    const tax = (price * 0.0118) / 12; // ~1.18% effective
    const insurance = (price * 0.0035) / 12;
    const total = piti + tax + insurance;
    return { down, principal, piti, tax, insurance, total };
  }, [price, downPct, rate, term]);

  const slider = (id, label, value, shown, set, min, max, step) => (
    <div className="slide">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{shown}</output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        style={{ "--at": `${((value - min) / (max - min)) * 100}%` }}
        onChange={(event) => set(Number(event.target.value))}
      />
    </div>
  );

  return (
    <section id="estimate" className="payment" aria-labelledby="payment-title">
      <div className="payment__inner">
        <div className="payment__answer">
          <h2 id="payment-title">Monthly payment estimate</h2>
          <p className="payment__total" aria-live="polite">{fmtUSD(result.total)}</p>
          <dl className="facts">
            <div><dt>Principal and interest</dt><dd>{fmtUSD(result.piti)}</dd></div>
            <div><dt>Property tax (est.)</dt><dd>{fmtUSD(result.tax)}</dd></div>
            <div><dt>Insurance (est.)</dt><dd>{fmtUSD(result.insurance)}</dd></div>
          </dl>
        </div>
        <form aria-label="Mortgage estimator inputs" onSubmit={(event) => event.preventDefault()}>
          {slider("home-price", "Home price", price, fmtUSD(price), setPrice, 2000000, 6000000, 5000)}
          {slider("down-payment", "Down payment", downPct, `${downPct}% (${fmtUSD(result.down)})`, setDownPct, 5, 60, 1)}
          {slider("interest-rate", "Interest rate", rate, `${rate.toFixed(2)}%`, setRate, 3, 9, 0.05)}
          <fieldset>
            <legend>Loan term</legend>
            {[15, 20, 30].map((years) => (
              <label key={years} className="term">
                <input type="radio" name="term" checked={term === years} onChange={() => setTerm(years)} />
                {years} years
              </label>
            ))}
          </fieldset>
          <p className="fine">
            Loan amount {fmtUSD(result.principal)}. Taxes and insurance estimated from the price.
            Numbers are for planning only.
          </p>
        </form>
      </div>
    </section>
  );
}
