import { Dialog } from "@base-ui/react/dialog";
import { Aperture, ArrowRight, CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, Clock3, Plus, RefreshCw, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { client, useLive, useMutation, type AppProps } from "./client";
import type { CalendarOutput, MySessionsOutput, SampleWeekOutput, SetHoursOutput } from "../sp/_generated/client/types";

type Slot = CalendarOutput["slots"][number];
type Panel = { type: "hours"; hour: number } | { type: "appointment"; slot: Slot } | { type: "mine" };

const services = ["Portrait", "Family", "Headshots", "Product"];
const hours = [9, 10, 11, 12, 13, 14, 15, 16];
const hourMs = 3_600_000;
const dayStart = (hour: number) => Math.floor(hour / 24) * 24;
const today = () => dayStart(Date.now() / hourMs);
const dateKey = (hour: number) => new Date(hour * hourMs).toISOString().slice(0, 10);
const readDay = (day: string) => Date.parse(day + "T00:00:00Z") / hourMs;
const clock = (hour: number) => String(hour % 24).padStart(2, "0") + ":00";
const format = (hour: number, options: Intl.DateTimeFormatOptions) =>
  new Date(hour * hourMs).toLocaleDateString("en-US", { timeZone: "UTC", ...options });
const weekday = (day: number) => format(day, { weekday: "short" });
const label = (day: number) => format(day, { month: "short", day: "numeric" });
const when = (hour: number) => `${weekday(hour)}, ${label(hour)} · ${clock(hour)}–${clock(hour + 1)}`;
const message = (error: unknown) => error instanceof Error ? error.message : "Something went wrong. Please try again.";
const closed = (hour: number): Slot => ({
  hour, revision: 0, state: "closed", client: "", session: "", email: "", notes: "",
});

function weekTitle(day: number) {
  const end = day + 144;
  const sameMonth = dateKey(day).slice(0, 7) === dateKey(end).slice(0, 7);
  const last = sameMonth ? format(end, { day: "numeric" }) : label(end);
  const year = dateKey(end).slice(0, 4);
  const from = dateKey(day).startsWith(year) ? label(day) : label(day) + ", " + dateKey(day).slice(0, 4);
  return `${from} – ${last}, ${year}`;
}

function HoursForm({ initial, save, busy }: {
  initial: number; save: (hour: number, length: number) => void; busy: boolean;
}) {
  const [start, setStart] = useState(initial % 24);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    save(readDay(String(data.get("day"))) + start, Number(data.get("end")) - start);
  }
  return <form onSubmit={submit}>
    <p>Each hour opens one appointment. Existing bookings stay protected.</p>
    <label>Date<input name="day" type="date" min={dateKey(today())} max="2083-12-31" required defaultValue={dateKey(initial)} /></label>
    <div className="pair">
      <label>From<select value={start} onChange={(event) => setStart(Number(event.target.value))}>
        {hours.map((n) => <option key={n} value={n}>{clock(n)}</option>)}
      </select></label>
      <label>Until<select key={start} name="end" defaultValue={start + 1}>
        {hours.filter((n) => n >= start).map((n) => <option key={n} value={n + 1}>{clock(n + 1)}</option>)}
      </select></label>
    </div>
    <button className="primary" disabled={busy}>Open hours</button>
  </form>;
}

function MySessions({ visit }: { visit: (start: number) => void }) {
  const [{ rows, more }, setSessions] = useState<MySessionsOutput>({ rows: [], more: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(after: number) {
    setLoading(true);
    setError("");
    try {
      const page = await client.actions.mySessions({ after });
      setSessions((previous) => after ? { rows: [...previous.rows, ...page.rows], more: page.more } : page);
    } catch (failure) {
      setError(message(failure));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(0); }, []);

  return <div className="mine">
    {rows.map(({ hour, session }) => <div className="reservation" key={hour}>
      <button onClick={() => visit(dayStart(hour))}>
        <span><strong>{session}</strong>{when(hour)}</span><ArrowRight size={17} />
      </button>
      <a href={`/calendar/${hour}/`} download aria-label={`Add ${session} to calendar, ${when(hour)} UTC`}>
        <CalendarPlus size={17} /> <span>Add to calendar</span>
      </a>
    </div>)}
    {loading && <p role="status">Loading your bookings…</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && !rows.length && "You have no upcoming sessions."}
    {!loading && (more || error) && <button className="action" onClick={() => load(rows.at(-1)?.hour ?? 0)}>
      {error ? "Try again" : "Show more sessions"}
    </button>}
  </div>;
}

export function App({ user, loginUrl }: AppProps) {
  const staff = user?.role === "admin" || user?.role === "editor";
  const [first, setFirst] = useState<number | null>(null);
  const [day, setDay] = useState(0);
  const [version, setVersion] = useState(0);
  const [calendar, setCalendar] = useState<CalendarOutput | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const sample = useMutation(client.actions.sampleWeek);
  const hoursChange = useMutation(client.actions.setHours);
  const booking = useMutation(client.actions.reserve);
  const cancellation = useMutation(client.actions.cancelSession);
  const busy = sample.pending || hoursChange.pending || booking.pending || cancellation.pending;

  // Each transition appends a row. Staff can watch the count without subscribing to private slots.
  const changes = useLive(staff ? client.scheduleHistory.count() : null);

  useEffect(() => {
    const value = new URLSearchParams(location.search).get("from") ?? "";
    const start = readDay(value);
    setFirst(start >= 0 && start <= 1000000 ? start : today());
  }, []);

  useEffect(() => {
    if (first === null || changes.loading) return;
    let active = true;
    const url = new URL(location.href);
    url.searchParams.set("from", dateKey(first));
    history.replaceState(history.state, "", url);
    client.actions.calendar({ first }).then((result) => {
      if (active) setCalendar(result);
    }).catch((failure) => {
      if (active) setError(message(failure));
    });
    return () => { active = false; };
  }, [first, version, changes.loading, changes.data]);

  function open(next: Panel | null) {
    if (busy) return;
    setError("");
    setNotice("");
    setPanel(next);
  }
  function visit(start: number, status = "") {
    setCalendar(null);
    setError("");
    setNotice(status);
    setFirst(start);
    setDay(0);
    setVersion((n) => n + 1);
    setPanel(null);
  }
  if (first === null) return <p role="status">Loading the schedule…</p>;
  const start = first;
  const days = Array.from({ length: 7 }, (_, index) => start + index * 24);
  const selected = days[day];
  const rows = new Map(calendar?.slots.map((slot) => [slot.hour, slot]));
  const appointment = panel?.type === "appointment" ? panel.slot : null;

  async function save(change: () => Promise<SetHoursOutput | SampleWeekOutput>, status: string) {
    if (busy) return;
    setError("");
    try {
      const result = await change();
      if ("first" in result) {
        visit(result.first, status);
      } else {
        const { hour } = result;
        const next = hour < start || hour >= start + 168 ? dayStart(hour) : start;
        visit(next, status);
        setDay(Math.floor((hour - next) / 24));
      }
    } catch (failure) {
      setError(message(failure));
    }
  }

  function cell(hour: number) {
    const slot = rows.get(hour) ?? closed(hour);
    const past = hour * hourMs <= Date.now();
    const available = slot.state === "open" && !past;
    const booked = slot.state === "booked";
    const details = booked && slot.client;
    const canOpen = slot.state === "closed" && staff && !past;
    const text = available ? "Available" : booked ? "Booked" : "Closed";
    return <button type="button" key={hour} className={`appointment ${details ? "session" : available ? "open" : booked ? "taken" : "closed"}`}
      data-session={slot.session} data-day={dayStart(hour) === selected}
      aria-label={`${canOpen ? "Open" : details ? slot.client : text} · ${when(hour)}`}
      disabled={!(canOpen || details || available)}
      onClick={() => open(canOpen ? { type: "hours", hour } : { type: "appointment", slot })}>
      <time className="on-phone">{clock(hour)}</time>
      {details ? <span><strong>{slot.client}</strong><small>{slot.session}</small></span>
        : available ? <span><Plus size={14} /> Available</span>
        : booked ? <span>Booked</span>
        : canOpen ? <span><Plus size={16} /><span className="on-phone">Open hour</span></span>
        : <span className="on-phone">Closed</span>}
    </button>;
  }

  return <main className="studio">
    <header className="bar">
      <div className="brand"><Aperture size={28} strokeWidth={2.25} />Stillroom</div>
      <span className="place">Reykjavík studio</span>
      <div className="spacer" />
      {user ? <>
        <button className="quiet" onClick={() => open({ type: "mine" })}><CalendarDays size={16} />My sessions</button>
        <span className="avatar" title={user.name}>{user.name.slice(0, 1)}</span>
      </> : <a className="action" href={loginUrl}>Sign in to book</a>}
    </header>
    <section className="workspace" aria-label="Studio schedule">
      <div className="toolbar">
        <h1>{weekTitle(start)}</h1>
        <div className="navigate">
          <button aria-label="Previous week" disabled={start < 168} onClick={() => visit(start - 168)}><ChevronLeft size={17} /></button>
          <button onClick={() => visit(today())}>Today</button>
          <button aria-label="Next week" disabled={start + 168 > 1000000} onClick={() => visit(start + 168)}><ChevronRight size={17} /></button>
        </div>
        <button className="quiet" aria-label="Reload calendar" onClick={() => visit(start)}><RefreshCw size={16} /></button>
        <div className="spacer" />
        {staff && <button className="primary" disabled={busy}
          onClick={() => open({ type: "hours", hour: Math.max(selected, today() + 24) + 9 })}>
          <Plus size={17} />Add hours
        </button>}
      </div>
      {!staff && <p className="booking-copy">Book an hour at Stillroom. Choose an available time for a portrait, headshots, a family shoot or product photography.</p>}
      {changes.error && <p role="status">Live updates paused. Reload the calendar to check for changes.</p>}
      {!panel && error && <p role="alert">{error}</p>}
      {!panel && notice && <p role="status" className="notice">{notice}<button aria-label="Dismiss" onClick={() => setNotice("")}><X size={15} /></button></p>}
      {calendar?.empty && <div className="welcome">
        <p><strong>Set your first hours</strong>Open a time on the calendar or try a sample week starting tomorrow.</p>
        <button className="action" disabled={busy} onClick={() => save(() => sample.mutate(), "Sample week added.")}>Load sample week</button>
      </div>}
      {!calendar ? (!error && <p role="status">Loading the schedule…</p>) : <>
        <div className="week">
          <div className="timezone"><Clock3 size={14} />UTC</div>
          {days.map((date, index) => <button key={date} className="date" aria-pressed={day === index}
            onClick={() => setDay(index)}>
            {weekday(date)} <strong>{format(date, { day: "numeric" })}</strong>
          </button>)}
          {hours.map((n) => <div key={n} className="row">
            <time className="hour">{clock(n)}</time>
            {days.map((date) => cell(date + n))}
          </div>)}
        </div>
        <footer>
          {staff ? <div className="legend">{services.map((service) => <span key={service} data-session={service}>{service}</span>)}</div>
            : <span>Choose an available time to book.</span>}
          <span>Reykjavík time (UTC)</span>
        </footer>
      </>}
    </section>
    <Dialog.Root open={panel !== null} onOpenChange={(value) => { if (!value) open(null); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="shade" />
        <Dialog.Popup className="studio popup">
          <Dialog.Close className="quiet close" disabled={busy} aria-label="Close"><X size={19} /></Dialog.Close>
          <Dialog.Title>{panel?.type === "mine" ? "My sessions" : panel?.type === "hours" ? "Add studio hours"
            : appointment?.state === "booked" ? appointment.session : "Book a session"}</Dialog.Title>
          <Dialog.Description>{appointment ? when(appointment.hour) + " UTC" : "Reykjavík studio · UTC"}</Dialog.Description>
          {panel?.type === "mine" && <MySessions visit={visit} />}
          {panel?.type === "hours" && <HoursForm initial={panel.hour} busy={busy} save={(hour, length) =>
            save(() => hoursChange.mutate({ hour, length, open: true }), "Hours added.")} />}
          {appointment && appointment.state === "open" && (!user
            ? <a className="primary" href={loginUrl}>Sign in to book</a>
            : <form onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              save(() => booking.mutate({
                hour: appointment.hour, revision: appointment.revision,
                client: String(data.get("client")), email: String(data.get("email")),
                session: String(data.get("session")), notes: String(data.get("notes")),
              }), `Booked for ${when(appointment.hour)} UTC.`);
            }}>
              <label>Session<select name="session">{services.map((service) => <option key={service}>{service}</option>)}</select></label>
              <label>Client name<input autoComplete="name" name="client" maxLength={100} defaultValue={staff ? "" : user.name} required /></label>
              <label>Contact email<input autoComplete="email" name="email" type="email" maxLength={191} required /></label>
              <label>Session notes (optional)<textarea name="notes" maxLength={500} rows={2} /></label>
              <button className="primary" disabled={busy}>Confirm booking</button>
              {staff && <button type="button" className="action" disabled={busy}
                onClick={() => save(() => hoursChange.mutate({ hour: appointment.hour, length: 1, open: false }), "Hour closed.")}>
                Close this hour
              </button>}
            </form>)}
          {appointment?.state === "booked" && <div className="details">
            <strong>{appointment.client}</strong>
            <span>{appointment.email}</span>
            {appointment.notes && <p>{appointment.notes}</p>}
            {appointment.hour * hourMs > Date.now() && <>
              <p>Cancelling makes this hour available again.</p>
              <button className="danger" disabled={busy}
                onClick={() => save(() => cancellation.mutate({ hour: appointment.hour, revision: appointment.revision }), "Booking cancelled.")}>
                Cancel booking
              </button>
            </>}
          </div>}
          {error && <p role="alert">{error}</p>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  </main>;
}
