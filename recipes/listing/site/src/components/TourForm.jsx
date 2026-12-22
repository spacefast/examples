import { useEffect, useRef, useState } from "react";
import { property, agent } from "../data.js";
import "../lib/example-notice.js";
import { postReply } from "../lib/save-reply.js";

const isoDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const TIMES = ["Morning", "Midday", "Afternoon", "Evening"];

function nextDates(count = 6) {
  const out = [];
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (out.length < count) {
    const day = d.getDay();
    if (day !== 0) {
      out.push({
        value: isoDay(d),
        label: d.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        }),
      });
    }
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export default function TourForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "Afternoon",
    message: "",
  });
  // The request as it was saved, for the receipt.
  const [sent, setSent] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const receipt = useRef(null);
  useEffect(() => {
    if (sent) receipt.current.focus();
  }, [sent]);

  // The first date stands until the visitor picks one, and again if their pick has gone by.
  const dates = nextDates();
  const day = dates.find((d) => d.value === form.date) ?? dates[0];

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    if (day.value < nextDates()[0].value) {
      return setError("That date is no longer available. Check the new date and try again.");
    }
    setError("");
    setSending(true);
    try {
      const request = { ...form, date: day.value };
      await postReply(request);
      setSent({ ...request, day: day.label });
    } catch (problem) {
      setError(problem.message);
    } finally {
      setSending(false);
    }
  };

  const field = (key, label, props) => (
    <label className="field">
      <span>{label}</span>
      <input required value={form[key]} onChange={set(key)} {...props} />
    </label>
  );
  const choice = (key, label, options, value = form[key]) => (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={set(key)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );

  return (
    <section id="tour" className="tour" aria-labelledby="tour-title">
      <div>
        {sent ? (
          <div className="receipt" role="status">
            <h2 id="tour-title" ref={receipt} tabIndex={-1}>
              Tour request saved, {sent.name.trim().split(" ")[0]}.
            </h2>
            <p>
              {agent.name} has your request to view {property.address} on {sent.day} ({sent.time.toLowerCase()}).
            </p>
            <button type="button" className="btn btn--line" onClick={() => setSent(null)}>
              Request another time
            </button>
          </div>
        ) : (
          <>
            <h2 id="tour-title">Request a tour</h2>
            <p>Your request goes directly to {agent.name}.</p>
            <form onSubmit={submit} noValidate aria-busy={sending}>
              {field("name", "Full name", { type: "text", autoComplete: "name", maxLength: 120 })}
              {field("phone", "Phone", { type: "tel", autoComplete: "tel", maxLength: 40 })}
              {field("email", "Email", { type: "email", autoComplete: "email", maxLength: 191 })}
              {choice("date", "Preferred date", dates, day.value)}
              {choice("time", "Time of day", TIMES.map((t) => ({ value: t, label: t })))}
              <label className="field">
                <span>Notes (optional)</span>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={form.message}
                  onChange={set("message")}
                  placeholder="Questions or rooms you want to focus on"
                />
              </label>
              <example-notice />
              <button type="submit" className="btn" disabled={sending}>
                {sending ? "Sending request..." : "Request a tour"}
              </button>
              {error && <p className="problem" role="alert">{error}</p>}
              <p className="fine">Your contact details are used only to arrange this showing.</p>
            </form>
          </>
        )}
      </div>
      <address>
        <p className="agent">{agent.name}</p>
        <p>{agent.title}, {agent.brokerage}</p>
        <p><a href={agent.phoneHref}>{agent.phone}</a></p>
        <p><a href={`mailto:${agent.email}`}>{agent.email}</a></p>
        <p>{agent.blurb}</p>
      </address>
    </section>
  );
}
