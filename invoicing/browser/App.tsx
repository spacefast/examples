import { useEffect, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleDollarSign,
  FilePlus2,
  FileText,
  ListFilter,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Search,
  UsersRound,
} from "lucide-react";
import { client, useLive, useMutation, type AppProps } from "./client";
import type { AddSampleLedgerOutput, Invoice as Bill, Entry, LedgerOutput as Ledger, SaveInvoiceOutput } from "../sp/_generated/client/types";
import { Editor, type Panel } from "./Forms";
import { date, day, loadLedger, money, status } from "./ledger";

function Wordmark() {
  return (
    <div className="wordmark">
      <svg viewBox="0 0 32 32" width={32} height={32} fill="currentColor" aria-hidden="true">
        <path d="M3 5a3 3 0 0 1 3-3h20a3 3 0 0 1 3 3v23l-4-2-4 3-5-3-5 3-4-3-4 2z" />
        <path fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" d="M9 10h14m-14 5h14m-6 5h6" />
      </svg>
      Folio
    </div>
  );
}

function Status({ bill }: { bill: Bill }) {
  const state = status(bill);
  return (
    <span className={"status " + state}>
      {state === "Paid" ? <Check /> : <i />}
      {state}
    </span>
  );
}

function History({ bill }: { bill: Bill }) {
  const [rows, setRows] = useState<Entry[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    async function read() {
      const entries: Entry[] = [];
      let through = bill.revision;
      while (current && through > 0) {
        const batch = await client.actions.activity({ invoiceId: bill.id, through });
        entries.push(...batch);
        if (batch.length < 100) break;
        through = batch[batch.length - 1].revision - 1;
      }
      if (current) setRows(entries);
    }
    read().catch((error) => {
      if (current) setError(error.message);
    });
    return () => {
      current = false;
    };
  }, [bill]);
  return (
    <section className="history">
      <h3>Activity</h3>
      {error && <p role="alert">{error}</p>}
      {rows.map((entry) => (
        <div key={entry.id} className="entry">
          <span>
            {entry.event}
            {entry.cents > 0 && <strong> {money(entry.cents)}</strong>}
            {entry.reference && <small>{entry.reference}</small>}
          </span>
          <time>{date(entry.date)}</time>
        </div>
      ))}
    </section>
  );
}

function Document({ bill }: { bill: Bill }) {
  return (
    <article className="paper">
      <div className="row paper-heading">
        <h2>{bill.draft ? "Draft invoice" : "Invoice"}</h2>
        <span>{bill.number}</span>
      </div>
      <div className="columns">
        <div>
          <small>From</small>
          <strong>{bill.sender.name}</strong>
          <p>{bill.sender.address}</p>
          <p>{bill.sender.email}</p>
        </div>
        <div>
          <small>Bill to</small>
          <strong>{bill.customer.name}</strong>
          <p>{bill.customer.address}</p>
          <p>{bill.customer.email}</p>
        </div>
      </div>
      <div className="columns dates">
        <div>
          <small>Issued</small>
          {date(bill.issued)}
        </div>
        <div>
          <small>Due date</small>
          {date(bill.due)}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Qty</th>
            <th>Rate</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.map((item, index) => (
            <tr key={index}>
              <td>{item.description}</td>
              <td>{item.quantity}</td>
              <td>{money(item.rate)}</td>
              <td>{money(item.quantity * item.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="totals">
        <div className="row">
          <span>Total</span>
          <strong>{money(bill.total)}</strong>
        </div>
        {bill.paid > 0 && (
          <div className="row">
            <span>Paid</span>
            <span>−{money(bill.paid)}</span>
          </div>
        )}
        <div className="row amount">
          <span>
            Balance due <small>USD</small>
          </span>
          <strong>{money(bill.total - bill.paid)}</strong>
        </div>
      </div>
      {bill.terms && <p className="terms">{bill.terms}</p>}
    </article>
  );
}

function Workspace() {
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [clients, setClients] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All invoices");
  const [selected, setSelected] = useState(0);
  const [showPaper, setShowPaper] = useState(false);
  const [dialog, setDialog] = useState<Panel | null>(null);
  const [loading, setLoading] = useState(true);
  const invoice = useMutation(client.actions.saveInvoice);
  const contact = useMutation(client.actions.saveClient);
  const payment = useMutation(client.actions.recordPayment);
  const archive = useMutation(client.actions.archiveInvoice);
  const sample = useMutation(client.actions.addSampleLedger);
  const busy = loading || invoice.pending || contact.pending || payment.pending || archive.pending || sample.pending;
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);
  const [saved, setSaved] = useState(false);

  // Every invoice change appends one activity row. Watch just the newest entry.
  // Refresh only for an unseen revision, and never replace a form under its editor.
  const latest = useLive(client.entries.list({ orderBy: { id: "desc" }, limit: 1 })).data?.[0];
  const changed = latest && ledger && latest.revision >
    (ledger.bills.find((bill) => bill.id === latest.invoiceId)?.revision ?? 0);
  useEffect(() => {
    if (changed && !busy && !error && !dialog) setReload((value) => value + 1);
  }, [changed, busy, error, dialog]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    loadLedger()
      .then((result) => {
        if (current) {
          setLedger(result);
          setSaved(false);
        }
      })
      .catch((error) => {
        if (current) setError(error.message);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [reload]);

  function refresh() {
    setError("");
    setReload((value) => value + 1);
  }

  function switchView(showClients: boolean) {
    setClients(showClients);
    setShowPaper(false);
    setSearch("");
    setFilter("All invoices");
    setNotice("");
  }

  function open(panel: Panel | null) {
    setDialog(panel);
    setNotice("");
    setError("");
  }

  async function save(
    request: Promise<SaveInvoiceOutput | AddSampleLedgerOutput>,
    view: "invoice" | "client" | "archive" = "invoice",
  ) {
    setError("");
    try {
      const result = await request;
      // The write committed. Never offer stale invoice actions while the ledger reloads or if it fails.
      setLedger(null);
      setSaved(true);
      open(null);
      if (view === "client") {
        switchView(true);
        setNotice("Client saved.");
      } else if (view === "archive") {
        setShowPaper(false);
        setSelected(0);
        setNotice(filter === "Archived" ? "Invoice restored." : "Invoice archived.");
      } else {
        switchView(false);
        if ("id" in result) {
          setSelected(result.id);
          setShowPaper(true);
        }
      }
      refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Refresh the ledger and try again.");
    }
  }

  const contacts = ledger?.contacts ?? [];
  const bills = ledger?.bills ?? [];
  const openBills = bills.filter((b) => !b.archived && !b.draft && b.paid < b.total);
  const total = openBills.reduce((sum, b) => sum + b.total - b.paid, 0);
  const matches = (words: string) => words.toLowerCase().includes(search.trim().toLowerCase());
  const filtered = bills.filter(
    (b) =>
      (filter === "Archived"
        ? b.archived
        : !b.archived && (filter === "All invoices" || filter === status(b))) &&
      matches(b.customer.name + " " + b.number),
  );
  const results = contacts.filter((c) => matches(c.name + " " + c.email));
  const bill = selected ? filtered.find((b) => b.id === selected) : filtered[0];
  const empty = ledger && contacts.length === 0;
  const newClient = () => open({ kind: "client" });

  return (
    <main className={"folio workspace" + (showPaper && bill && !clients ? " focus-paper" : "")}>
      <header>
        <Wordmark />
        <nav aria-label="Workspace">
          <button aria-pressed={!clients} onClick={() => switchView(false)}>
            <FileText />
            Invoices
          </button>
          <button aria-pressed={clients} onClick={() => switchView(true)}>
            <UsersRound />
            Clients
          </button>
        </nav>
        <button className="icon" aria-label="Refresh ledger" disabled={busy} onClick={refresh}>
          <RefreshCw />
        </button>
      </header>
      {error && ledger && !dialog && <p role="alert">{error}</p>}
      {!ledger && error ? (
        <section className="welcome">
          <h1>{saved ? "Changes saved" : "Couldn’t load the ledger"}</h1>
          <p role="alert">{saved && "Couldn’t refresh the ledger. "}{error}</p>
          <button className="primary" onClick={refresh} disabled={busy}>
            <RefreshCw />
            Try again
          </button>
        </section>
      ) : !ledger ? (
        <p className="quiet">Loading invoices…</p>
      ) : empty ? (
        <section className="welcome">
          <FilePlus2 size={38} />
          <h1>Start your ledger</h1>
          <p>
            Add your first client to create an invoice, or try seven fictional invoices and their payment
            history.
          </p>
          <button className="primary" onClick={newClient} disabled={busy}>
            <Plus />
            New client
          </button>
          <button onClick={() => save(sample.mutate())} disabled={busy}>
            Load sample invoices
          </button>
        </section>
      ) : (
        <div className={clients ? "directory" : "spread"}>
          <section className="rail">
            <div className="row rail-head">
              <h1>{clients ? "Clients" : "Invoices"}</h1>
              {clients ? (
                <button className="primary" onClick={newClient}>
                  <Plus />
                  New client
                </button>
              ) : (
                <button className="primary" onClick={() => open({ kind: "invoice" })}>
                  <Plus />
                  New invoice
                </button>
              )}
            </div>
            {notice && <p role="status">{notice}</p>}
            {!clients && (
              <div className="row summary">
                <span>{openBills.length} outstanding</span>
                <strong>{money(total)}</strong>
              </div>
            )}
            <div className="tools">
              <label className="search">
                <Search />
                <input
                  type="search"
                  value={search}
                  placeholder={clients ? "Search clients" : "Search invoices"}
                  aria-label={clients ? "Search clients" : "Search invoices"}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setSelected(0);
                  }}
                />
              </label>
              {!clients && (
                <label className="filter">
                  <ListFilter />
                  <select
                    value={filter}
                    aria-label="Filter invoices"
                    onChange={(e) => {
                      setFilter(e.target.value);
                      setSelected(0);
                    }}
                  >
                    {["All invoices", "Draft", "Open", "Partial", "Overdue", "Paid", "Archived"].map(
                      (value) => (
                        <option key={value}>{value}</option>
                      ),
                    )}
                  </select>
                  <ChevronDown />
                </label>
              )}
            </div>
            {clients
              ? results.map((c) => (
                  <div className="client-row" key={c.id}>
                    <div>
                      <strong>{c.name}</strong>
                      <small>{c.email}</small>
                    </div>
                    <button onClick={() => open({ kind: "client", client: c })}>Edit</button>
                    <button onClick={() => open({ kind: "invoice", clientId: c.id })}>
                      New invoice <ArrowUpRight />
                    </button>
                  </div>
                ))
              : filtered.map((b) => (
                  <button
                    key={b.id}
                    className="bill-row"
                    aria-pressed={bill?.id === b.id}
                    onClick={() => {
                      setSelected(b.id);
                      setShowPaper(true);
                    }}
                  >
                    <span>
                      <strong>{b.customer.name}</strong>
                      <strong>{money(b.total)}</strong>
                    </span>
                    <span>
                      <small>
                        {b.number} · {date(b.issued)}
                      </small>
                      <Status bill={b} />
                    </span>
                  </button>
                ))}
            {(clients ? !results.length : !filtered.length) && (
              <p className="quiet">
                {!bills.length && !clients
                  ? "Choose New invoice to bill your first client."
                  : "No results for this view."}
              </p>
            )}
          </section>
          {!clients && (
            <div className="desk">
              {bill ? (
                <div className="preview">
                  <div className="actions">
                    <button className="back" onClick={() => setShowPaper(false)}>
                      <ArrowLeft />
                      Back
                    </button>
                    <Status bill={bill} />
                    <div className="spacer" />
                    <button
                      className="icon"
                      aria-label={bill.archived ? "Restore invoice" : "Archive invoice"}
                      title={bill.archived ? "Restore invoice" : "Archive invoice"}
                      disabled={busy}
                      onClick={() =>
                        save(archive.mutate({
                          id: bill.id,
                          revision: bill.revision,
                          archived: !bill.archived,
                        }), "archive")
                      }
                    >
                      {bill.archived ? <ArchiveRestore /> : <Archive />}
                    </button>
                    <button
                      onClick={() => window.print()}
                      aria-label="Print or save PDF"
                      title="Print or save PDF"
                    >
                      <Printer />
                      <span>Print / PDF</span>
                    </button>
                    {!bill.archived &&
                      (bill.draft ? (
                        <button className="primary" onClick={() => open({ kind: "invoice", bill })}>
                          <Pencil />
                          Edit draft
                        </button>
                      ) : (
                        bill.total > bill.paid && (
                          <button
                            className="primary"
                            disabled={bill.issued > day()}
                            title={bill.issued > day() ? "Available on the issue date" : undefined}
                            onClick={() => open({ kind: "payment", bill })}
                          >
                            <CircleDollarSign />
                            Record payment
                          </button>
                        )
                      ))}
                  </div>
                  <Document bill={bill} />
                  <History key={bill.id + "-" + bill.revision} bill={bill} />
                </div>
              ) : (
                <p className="quiet">Select an invoice to preview it here.</p>
              )}
            </div>
          )}
        </div>
      )}
      {dialog && ledger && (
        <Editor
          ledger={ledger}
          panel={dialog}
          close={() => open(null)}
          save={{
            invoice: (input) => save(invoice.mutate(input)),
            client: (input) => save(contact.mutate(input), "client"),
            payment: (input) => save(payment.mutate(input)),
          }}
          busy={busy}
          error={error}
        />
      )}
    </main>
  );
}

export function App({ user, loginUrl }: AppProps) {
  if (user?.role === "admin" || user?.role === "editor") return <Workspace />;
  return (
    <main className="folio welcome">
      <Wordmark />
      <h1>Studio invoicing</h1>
      <p>
        {user
          ? "Ask a Space administrator for editor access to this ledger."
          : "Sign in with an editor account to manage invoices, clients and payments."}
      </p>
      {!user && (
        <a className="primary" href={loginUrl}>
          Sign in <ArrowUpRight />
        </a>
      )}
    </main>
  );
}
