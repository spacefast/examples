import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { ArrowLeft, ArrowUp, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Inbox, LockKeyhole, Plus, RefreshCw, Reply, RotateCcw, Search, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { client, useLive, useMutation, type AppProps } from "./client";
import type { Ticket, UpdateTicketInput } from "../sp/_generated/client/types";

const pageSize = 40;
type Viewer = NonNullable<AppProps["user"]>;
const filters = { all: "All requests", open: "Open", mine: "Assigned to me", unassigned: "Unassigned", resolved: "Resolved" };
type Filter = keyof typeof filters;
function refresh() {
  client.cache.invalidate();
}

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
  const { mutate, pending: busy, error, reset } = useMutation(client.actions.openTicket);
  const requestId = useRequestId();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = { subject: String(data.get("subject")).trim(), body: String(data.get("body")).trim() };
    try {
      const result = await mutate({ ...input, requestId: requestId(JSON.stringify(input)) });
      requestId("");
      setOpen(false);
      onSaved(result.id);
    } catch {
      // useMutation exposes the error below. Retain the draft and its retry key.
    }
  }
  return (
    <Dialog.Root open={open} onOpenChange={(value) => { if (!busy) { setOpen(value); reset(); } }}>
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
            {error && <p role="alert">{error.message}</p>}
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
  const { mutate, pending: busy, error, reset } = useMutation(client.actions.addMessage);
  const requestId = useRequestId();
  const mode = internal ? "note" : "reply";
  const body = drafts[mode];
  const send = internal ? "Save note" : ticket.resolved ? "Reply and reopen" : "Send reply";
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !body.trim()) return;
    try {
      const input = { ticketId: ticket.id, body: body.trim(), internal };
      await mutate({ ...input, requestId: requestId(JSON.stringify(input)) });
      requestId("");
      setDrafts({ ...drafts, [mode]: "" });
      saved();
    } catch {
      // useMutation exposes the error below. Retain the draft and its retry key.
    }
  }
  return (
    <form className={internal ? "composer internal" : "composer"} onSubmit={submit}>
      {staff && <div className="modes">
        <button type="button" disabled={busy} aria-pressed={!internal} onClick={() => { reset(); setInternal(false); }}><Reply />Reply</button>
        <button type="button" disabled={busy} aria-pressed={internal} onClick={() => { reset(); setInternal(true); }}><LockKeyhole />Internal note</button>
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
      {error && <p role="alert">{error.message}</p>}
      <div className="line">
        <span className="shortcut">Ctrl or ⌘ + Enter to send</span>
        <button className="primary" type="submit" disabled={busy || !body.trim()}>{busy ? "Saving…" : send}<ArrowUp /></button>
      </div>
    </form>
  );
}

function Conversation({ id, user, staff, back }: {
  id: number; user: Viewer; staff: boolean; back: () => void;
}) {
  const [history, setHistory] = useState(0);
  const { data: ticket, error: ticketError } = useLive(client.tickets.get(id));
  const { data: messages, error: messageError, loading } = useLive(client.messages.list({
    where: { ticketId: id }, orderBy: { id: "desc" }, limit: pageSize + 1, offset: history * pageSize,
  }));
  const update = useMutation(client.actions.updateTicket);
  const error = ticketError || messageError;
  const more = messages && messages.length > pageSize;
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [ticket?.id, messages?.[0]?.id]);
  async function change(action: UpdateTicketInput["action"]) {
    try {
      await update.mutate({ ticketId: id, action });
      setHistory(0);
    } catch {
      // Keep the current assignment and status until the mutation succeeds.
    }
  }
  return (
    <section className="conversation" aria-label="Conversation">
      <button className="back" onClick={back}><ArrowLeft />Inbox</button>
      {error && <p role="alert">{error.message} <button className="link" onClick={refresh}>Try again</button></p>}
      {update.error && <p role="alert">{update.error.message}</p>}
      {!ticket ? !error && <p role="status">Opening request…</p> : <>
        <header className="topic">
          <div className="line topic-line">
            <span className="ticket-id">#{ticket.id}</span>
            <span className={ticket.resolved ? "state done" : "state"}>{ticket.resolved ? "Resolved" : "Open"}</span>
            {staff && <button className="outline" disabled={update.pending} onClick={() => change(ticket.resolved ? "reopen" : "resolve")}>
              {ticket.resolved ? <RotateCcw /> : <CircleCheck />}{ticket.resolved ? "Reopen" : "Resolve"}
            </button>}
          </div>
          <h1>{ticket.subject}</h1>
          {staff && <Menu.Root>
            <Menu.Trigger className="assignee" disabled={update.pending}>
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
          {loading && <p role="status">Loading messages…</p>}
          {(more || history > 0) && <div className="line">
            <button className="link" disabled={!more} onClick={() => setHistory(history + 1)}>Earlier messages</button>
            <button className="link" disabled={!history} onClick={() => setHistory(history - 1)}>Later messages</button>
          </div>}
          {messages?.slice(0, pageSize).reverse().map(message => message.kind === "status" ?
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
        <Composer ticket={ticket} staff={staff} saved={() => setHistory(0)} />
      </>}
    </section>
  );
}

function Desk({ user }: { user: Viewer }) {
  const staff = user.role === "admin" || user.role === "editor";
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [active, setActive] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const where = filter === "resolved" ? { resolved: true }
    : filter === "open" ? { resolved: false }
    : filter === "mine" ? { assigneeId: user.id, resolved: false }
    : filter === "unassigned" ? { assigneeId: 0, resolved: false } : {};
  const { data: inbox, loading: pending, error } = useLive(client.tickets.list({
    where, search: search.trim(), orderBy: { updated: "desc", id: "desc" },
    limit: pageSize + 1, offset: page * pageSize,
  }));
  const more = inbox && inbox.length > pageSize;
  const samples = useMutation(client.actions.loadExamples);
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
    // Select once. A new arrival cannot replace the active request or its draft.
    if (!active && inbox?.length) setActive(inbox[0].id);
  }, [inbox, active]);
  async function examples() {
    try {
      await samples.mutate();
    } catch {
      // The sample button stays available to retry the same idempotent mutation.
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
        <NewRequest onSaved={(id) => { setSearch(""); setFilter("all"); setPage(0); open(id); }} />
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
        {error && <p role="alert">{error.message}</p>}
        {samples.error && <p role="alert">{samples.error.message}</p>}
        <div className="requests" aria-busy={pending}>
          {inbox?.slice(0, pageSize).map(ticket =>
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
          {!pending && !error && !inbox?.length && <div className="empty">
            <Inbox />
            <strong>{search || filter !== "all" || page ? "No matching requests" : "Your inbox is empty"}</strong>
            <p>{search || filter !== "all" || page ? "Try another search or filter." : "Create a request to start a conversation."}</p>
            {staff && !search && !page && filter === "all" && <button disabled={samples.pending} className="outline" onClick={examples}>{samples.pending ? "Loading…" : "Load sample requests"}</button>}
          </div>}
          {pending && !inbox && <p role="status">Loading requests…</p>}
        </div>
        {(page > 0 || more) && <div className="pages line">
          <button disabled={!page} className="icon" aria-label="Previous page" onClick={() => { reset(); setPage(page - 1); }}><ChevronLeft /></button>
          Page {page + 1}
          <button disabled={!more} className="icon" aria-label="Next page" onClick={() => { reset(); setPage(page + 1); }}><ChevronRight /></button>
        </div>}
      </section>
      {active ? <Conversation key={active} id={active} user={user} staff={staff} back={() => open(0)} /> :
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
