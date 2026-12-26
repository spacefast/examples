import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { ArrowLeft, ArrowUp, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Inbox, LockKeyhole, Plus, RefreshCw, Reply, RotateCcw, Search, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { query, mutate, type AppProps } from "./client";

type Ticket = {
  id: number;
  customer: string;
  subject: string;
  preview: string;
  assignee: string;
  assigneeId: number;
  resolved: boolean;
  updated: number;
};
type Message = {
  id: number;
  author: string;
  sent: number;
  kind: "request" | "reply" | "note" | "status";
  body: string;
};
type Page<T> = { rows: T[]; more: boolean };
type Thread = Page<Message> & { ticket: Ticket };
type Viewer = NonNullable<AppProps["user"]>;
const filters = { all: "All requests", open: "Open", mine: "Assigned to me", unassigned: "Unassigned", resolved: "Resolved" };
type Filter = keyof typeof filters;
const visibleError = (reason: unknown) => reason instanceof Error ? reason.message : "Something went wrong. Try again.";

function Logo() {
  return (
    <span className="brand">
      <svg width="40" height="27" viewBox="0 0 40 27" aria-hidden="true">
        <path d="M25 14.5c-2.7 5-6.3 8-11.9 8a9 9 0 1 1 0-18c4.2 0 7.1 2.2 9.2 5.4M15 12.5c2.7-5 6.3-8 11.9-8a9 9 0 1 1 0 18c-4.2 0-7.1-2.2-9.2-5.4" fill="none" stroke="currentColor" strokeWidth="4.3" strokeLinecap="round" />
      </svg>
      Tandem
    </span>
  );
}

function Avatar({ name }: { name: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
  return <span aria-hidden="true" className={`avatar color-${name.charCodeAt(0) % 6}`}>{initials}</span>;
}

function Time({ seconds, compact = false }: { seconds: number; compact?: boolean }) {
  const date = new Date(seconds * 1000);
  const today = date.toDateString() === new Date().toDateString();
  const day = date.toLocaleDateString("en", { month: "short", day: "numeric" });
  const hour = date.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" });
  const stamp = today ? hour : compact ? day : day + ", " + hour;
  return <time dateTime={date.toISOString()} title={date.toLocaleString()}>
    {stamp}
  </time>;
}

// Reuse the key if an unchanged submission loses its response.
function useRequestId() {
  const pending = useRef({ key: "", id: "" });
  return (key: string) => {
    if (pending.current.key !== key) pending.current = { key, id: crypto.randomUUID() };
    return pending.current.id;
  };
}

function NewRequest({ onSaved }: { onSaved: (id: number) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRequestId();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = { subject: String(data.get("subject")).trim(), body: String(data.get("body")).trim() };
    setBusy(true);
    setError("");
    try {
      const result = await mutate<{ id: number }>("openTicket", { ...input, requestId: requestId(JSON.stringify(input)) });
      requestId("");
      setOpen(false);
      onSaved(result.id);
    } catch (reason) {
      setError(visibleError(reason));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog.Root open={open} onOpenChange={(value) => { if (!busy) { setOpen(value); setError(""); } }}>
      <Dialog.Trigger className="primary"><Plus size={17} />New request</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="shade" />
        <Dialog.Popup className="new-request">
          <div className="line">
            <Dialog.Title>New request</Dialog.Title>
            <Dialog.Close className="icon" aria-label="Close form"><X /></Dialog.Close>
          </div>
          <Dialog.Description>Only you and the support team can read this conversation.</Dialog.Description>
          <form onSubmit={submit}>
            <label>Subject<input name="subject" disabled={busy} required maxLength={140} placeholder="What can we help with?" /></label>
            <label>Message<textarea rows={6} name="body" disabled={busy} required maxLength={4000} placeholder="Include an order number if you have one." /></label>
            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={busy} className="primary">{busy ? "Creating…" : "Create request"}</button>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Composer({ ticket, staff, saved }: { ticket: Ticket; staff: boolean; saved: () => void }) {
  const [internal, setInternal] = useState(false);
  const [drafts, setDrafts] = useState({ reply: "", note: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRequestId();
  const mode = internal ? "note" : "reply";
  const body = drafts[mode];
  const send = internal ? "Save note" : ticket.resolved ? "Reply and reopen" : "Send reply";
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !body.trim()) return;
    setBusy(true);
    setError("");
    try {
      const input = { ticketId: ticket.id, body: body.trim(), internal };
      await mutate("addMessage", { ...input, requestId: requestId(JSON.stringify(input)) });
      requestId("");
      setDrafts({ ...drafts, [mode]: "" });
      saved();
    } catch (reason) {
      setError(visibleError(reason));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className={internal ? "composer internal" : "composer"} onSubmit={submit}>
      {staff && <div className="modes">
        <button type="button" disabled={busy} aria-pressed={!internal} onClick={() => setInternal(false)}><Reply />Reply</button>
        <button type="button" disabled={busy} aria-pressed={internal} onClick={() => setInternal(true)}><LockKeyhole />Internal note</button>
      </div>}
      <textarea
        aria-label={internal ? "Note" : "Your reply"}
        placeholder={internal ? "Only the support team will see this note." : staff ? `Reply to ${ticket.customer}…` : "Reply to support…"}
        disabled={busy} maxLength={4000} rows={3} value={body}
        onChange={(event) => setDrafts({ ...drafts, [mode]: event.target.value })}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />
      {error && <p role="alert">{error}</p>}
      <div className="line">
        <span className="shortcut">Ctrl or ⌘ + Enter to send</span>
        <button className="primary" type="submit" disabled={busy || !body.trim()}>{busy ? "Saving…" : send}<ArrowUp /></button>
      </div>
    </form>
  );
}

function Conversation({ id, user, staff, back, refresh, revision }: {
  id: number; user: Viewer; staff: boolean; back: () => void; refresh: () => void; revision: number;
}) {
  const [thread, setThread] = useState<Thread>();
  const [history, setHistory] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let current = true;
    setError("");
    query<Thread>("conversation", { ticketId: id, page: history })
      .then(result => { if (current) setThread(result); })
      .catch(reason => { if (current) setError(visibleError(reason)); });
    return () => { current = false; };
  }, [id, history, revision]);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [thread]);
  async function change(action: "resolve" | "reopen" | "claim" | "release") {
    setBusy(true);
    setError("");
    try {
      await mutate("updateTicket", { ticketId: id, action });
      setHistory(0);
      refresh();
    } catch (reason) {
      setError(visibleError(reason));
    } finally {
      setBusy(false);
    }
  }
  const ticket = thread?.ticket;
  return (
    <section className="conversation" aria-label="Conversation">
      <button className="back" onClick={back}><ArrowLeft />Inbox</button>
      {error && <p role="alert">{error} <button className="link" onClick={refresh}>Try again</button></p>}
      {!ticket || !thread ? !error && <p role="status">Opening request…</p> : <>
        <header className="topic">
          <div className="line topic-line">
            <span className="ticket-id">#{ticket.id}</span>
            <span className={ticket.resolved ? "state done" : "state"}>{ticket.resolved ? "Resolved" : "Open"}</span>
            {staff && <button className="outline" disabled={busy} onClick={() => change(ticket.resolved ? "reopen" : "resolve")}>
              {ticket.resolved ? <RotateCcw /> : <CircleCheck />}{ticket.resolved ? "Reopen" : "Resolve"}
            </button>}
          </div>
          <h1>{ticket.subject}</h1>
          {staff && <Menu.Root>
            <Menu.Trigger className="assignee" disabled={busy}>
              <UserRound />{ticket.assignee ? "Assigned to " + ticket.assignee : "Unassigned"}<ChevronDown />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner align="start" sideOffset={5} className="popover">
                <Menu.Popup className="options">
                  <Menu.Item disabled={ticket.assigneeId === user.id} onClick={() => change("claim")}>Assign to me</Menu.Item>
                  <Menu.Item disabled={!ticket.assigneeId} onClick={() => change("release")}>Unassign</Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>}
        </header>
        <div className="messages" ref={list} role="log" aria-label="Messages">
          {(thread.more || history > 0) && <div className="line">
            <button className="link" disabled={!thread.more} onClick={() => setHistory(history + 1)}>Earlier messages</button>
            <button className="link" disabled={!history} onClick={() => setHistory(history - 1)}>Later messages</button>
          </div>}
          {[...thread.rows].reverse().map(message => message.kind === "status" ?
            <p key={message.id} className="event"><CircleCheck />{message.author} {message.body}<Time seconds={message.sent} /></p> :
            <article key={message.id} className={message.kind}>
              {message.kind === "request" ? <Avatar name={message.author} /> : <span aria-hidden="true" className="staff-icon"><Logo /></span>}
              <div>
                <div className="byline">
                  <strong>{message.author}</strong>
                  {message.kind === "reply" && <span>Support</span>}
                  {message.kind === "note" && <span><LockKeyhole />Internal note</span>}
                  <Time seconds={message.sent} />
                </div>
                <p>{message.body}</p>
              </div>
            </article>
          )}
        </div>
        <Composer ticket={ticket} staff={staff} saved={() => { setHistory(0); refresh(); }} />
      </>}
    </section>
  );
}

function Desk({ user }: { user: Viewer }) {
  const staff = user.role === "admin" || user.role === "editor";
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [inbox, setInbox] = useState<Page<Ticket>>();
  const [active, setActive] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const refresh = () => setRevision(value => value + 1);
  function show(id: number) {
    if (id) setActive(id);
    setMobileOpen(id > 0);
  }
  function open(id: number) {
    show(id);
    const address = new URL(location.href);
    if (id) address.searchParams.set("request", String(id));
    else address.searchParams.delete("request");
    history.pushState(null, "", address);
  }
  useEffect(() => {
    function restore() {
      const id = Number(new URL(location.href).searchParams.get("request"));
      show(Number.isSafeInteger(id) && id > 0 ? id : 0);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => {
    let current = true;
    setPending(true);
    setError("");
    const timeout = setTimeout(() => {
      query<Page<Ticket>>("supportInbox", { filter, search, page })
        .then(result => {
          if (!current) return;
          setInbox(result);
          // Choose a default only once. A newly arrived request must never replace a draft.
          setActive(id => id || result.rows[0]?.id || 0);
        })
        .catch(reason => { if (current) setError(visibleError(reason)); })
        .finally(() => { if (current) setPending(false); });
    }, search ? 180 : 0);
    return () => { current = false; clearTimeout(timeout); };
  }, [revision, filter, search, page]);
  async function examples() {
    setSeeding(true);
    try {
      await mutate("loadExamples");
      refresh();
    } catch (reason) {
      setError(visibleError(reason));
    } finally {
      setSeeding(false);
    }
  }
  function reset() {
    if (mobileOpen) open(0);
    setActive(0);
    setPage(0);
  }
  return (
    <main className={mobileOpen ? "desk opened" : "desk"}>
      <header className="bar">
        <Logo />
        <span className="desk-title">{staff ? "Team inbox" : "My requests"}</span>
        <NewRequest onSaved={(id) => { setSearch(""); setFilter("all"); setPage(0); open(id); refresh(); }} />
        <span className="account" title={user.name} aria-label={user.name}><Avatar name={user.name} /></span>
      </header>
      <section className="inbox" aria-label="Inbox">
        <div className="controls">
          <div className="line">
            <Menu.Root>
              <Menu.Trigger className="filter">{filters[filter]}<ChevronDown /></Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner align="start" sideOffset={5} className="popover">
                  <Menu.Popup className="options">
                    {(Object.keys(filters) as Filter[]).filter(key => staff || (key !== "mine" && key !== "unassigned")).map(key =>
                      <Menu.Item key={key} onClick={() => { if (key !== filter) { reset(); setFilter(key); } }}>{filters[key]}{key === filter && <Check />}</Menu.Item>
                    )}
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
            <button aria-label="Refresh inbox" className="icon" disabled={pending} onClick={refresh}><RefreshCw /></button>
          </div>
          <label className="search"><Search />
            <input type="search" value={search} maxLength={140} aria-label="Search requests" placeholder="Search requests" onChange={event => { reset(); setSearch(event.target.value); }} />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="requests" aria-busy={pending}>
          {inbox?.rows.map(ticket =>
            <button key={ticket.id} className="request-row" aria-current={active === ticket.id} onClick={() => open(ticket.id)}>
              <Avatar name={ticket.customer} />
              <span>
                <span className="line"><strong>{ticket.customer}</strong><Time seconds={ticket.updated} compact /></span>
                <span className="subject">{ticket.subject}</span>
                <span className="preview">{ticket.preview}</span>
              </span>
              {ticket.resolved && <CircleCheck aria-label="Resolved" className="solved" />}
            </button>
          )}
          {!pending && !error && !inbox?.rows.length && <div className="empty">
            <Inbox />
            <strong>{search || filter !== "all" || page ? "No matching requests" : "Your inbox is empty"}</strong>
            <p>{search || filter !== "all" || page ? "Try another search or filter." : "Create a request to start a conversation."}</p>
            {staff && !search && !page && filter === "all" && <button disabled={seeding} className="outline" onClick={examples}>{seeding ? "Loading…" : "Load sample requests"}</button>}
          </div>}
          {pending && !inbox && <p role="status">Loading requests…</p>}
        </div>
        {(page > 0 || inbox?.more) && <div className="pages line">
          <button disabled={!page} className="icon" aria-label="Previous page" onClick={() => { reset(); setPage(page - 1); }}><ChevronLeft /></button>
          Page {page + 1}
          <button disabled={!inbox?.more} className="icon" aria-label="Next page" onClick={() => { reset(); setPage(page + 1); }}><ChevronRight /></button>
        </div>}
      </section>
      {active ? <Conversation key={active} id={active} user={user} staff={staff} revision={revision} back={() => open(0)} refresh={refresh} /> :
        <section className="conversation blank"><Inbox /><h1>{staff ? "Team inbox" : "My requests"}</h1><p>Select a request to see the conversation.</p></section>}
    </main>
  );
}

export function App({ user, loginUrl }: AppProps) {
  if (!user) return <main className="welcome">
    <Logo />
    <h1>How can we help?</h1>
    <p>Sign in to ask the workshop a question or check a previous request.</p>
    <a className="primary" href={loginUrl}>Sign in to Tandem</a>
  </main>;
  return <Desk user={user} />;
}
