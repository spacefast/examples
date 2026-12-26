import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Boxes,
  Circle,
  CircleCheck,
  CircleDashed,
  CircleDot,
  CircleX,
  Columns3,
  Layers,
  Leaf,
  Lightbulb,
  MessageSquare,
  Orbit,
  Plus,
  Search,
  Shapes,
  Sparkles,
  Sun,
  Users,
  Waves,
  X,
} from "lucide-react";
import { mutate, query, type AppProps } from "./client";

const board = ["Qualified", "Proposal", "Review", "Won"] as const;
const stages = [...board, "Lost"] as const;
type Stage = (typeof stages)[number];
const statusIcons = {
  Qualified: CircleDashed,
  Proposal: Circle,
  Review: CircleDot,
  Won: CircleCheck,
  Lost: CircleX,
};
const pages = ["Deals", "Contacts", "Activity"] as const;
const pageIcons = { Deals: Columns3, Contacts: Users, Activity };
type View = (typeof pages)[number];
type Contact = { id: number; revision: number; name: string; email: string; company: string };
type Deal = {
  id: number;
  revision: number;
  title: string;
  stage: Stage;
  contactId: number;
  cents: number;
  nextStep: string;
};
type Event = {
  id: number;
  author: string;
  message: string;
  isNote: boolean;
  at: string;
  contactId: number;
  dealId?: number;
};
type Data = { contacts: Contact[]; deals: Deal[]; activity: Event[] };
type Panel =
  | { type: "deal"; deal?: Deal; contactId?: number; stage?: Stage }
  | { type: "contact"; person?: Contact; startDeal?: boolean };
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });
const fractional = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents: number) => (cents % 100 ? fractional : dollars).format(cents / 100);
const open = (deal: Deal) => deal.stage !== "Won" && deal.stage !== "Lost";
const value = (deals: Deal[]) => money(deals.reduce((sum, deal) => sum + deal.cents, 0));
const problem = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Try again.");
const alphabetic = (a: Contact, b: Contact) => a.company.localeCompare(b.company);
const logos = [Orbit, Lightbulb, Leaf, Shapes, Layers, Sun, Waves, Boxes, BookOpen];

function Mark({ contact }: { contact: Contact }) {
  const logo = (contact.id - 1) % logos.length;
  const Icon = logos[logo];
  return (
    <span aria-hidden="true" className={`crm-logo crm-color-${logo}`}>
      <Icon size={18} strokeWidth={2.25} />
    </span>
  );
}

function Brand() {
  return (
    <div className="crm-brand">
      <Orbit strokeWidth={2.3} size={26} />
      Orbit
    </div>
  );
}

function EditorGate({ loginUrl, user }: AppProps) {
  return (
    <main className="crm crm-gate">
      <div>
        <Brand />
        <h1>Sales pipeline</h1>
        <p>
          {user
            ? "Ask a Space administrator for editor access to view deals and contacts."
            : "Sign in with an editor account to open your team’s pipeline."}
        </p>
        {!user && (
          <a className="crm-primary" href={loginUrl}>
            Sign in <ArrowRight size={16} />
          </a>
        )}
      </div>
    </main>
  );
}

export function App(props: AppProps) {
  const { user } = props;
  if (!user || (user.role !== "editor" && user.role !== "admin")) return <EditorGate {...props} />;
  return <Workspace name={user.name} />;
}

async function readSales() {
  const all: Data = { contacts: [], deals: [], activity: [] };
  for (let offset = 0; ; offset += 100) {
    const rows = await query<Data>("sales", { offset });
    all.contacts.push(...rows.contacts);
    all.deals.push(...rows.deals);
    all.activity.push(...rows.activity);
    if (Math.max(rows.contacts.length, rows.deals.length, rows.activity.length) < 100) break;
  }
  all.contacts.sort(alphabetic);
  all.deals.reverse();
  all.activity.reverse();
  return all;
}

function Workspace({ name }: { name: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<View>("Deals");
  const [search, setSearch] = useState("");
  const [lost, setLost] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const [mobileStage, setMobileStage] = useState<Stage>("Qualified");
  const pendingNote = useRef<{ dealId: number; body: string; requestId: string } | null>(null);

  const refresh = useCallback(async () => {
    setLoadError("");
    try {
      setData(await readSales());
    } catch (err) {
      setLoadError(problem(err));
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  function show(next: Panel | null) {
    setPanel(next);
    setError("");
  }
  function navigate(next: View) {
    setView(next);
    setSearch("");
    setLost(false);
    show(null);
  }
  async function write<T>(action: string, input: object, done: (saved: T) => void) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const result = await mutate<T>(action, input);
      await refresh();
      done(result);
    } catch (err) {
      setError(problem(err));
    } finally {
      setBusy(false);
    }
  }
  if (!data && loadError)
    return (
      <div className="crm crm-gate">
        <div>
          <p role="alert">Couldn’t load your pipeline. {loadError}</p>
          <button type="button" className="crm-primary" onClick={refresh}>
            Try again
          </button>
        </div>
      </div>
    );
  if (!data)
    return (
      <div className="crm crm-gate" role="status">
        Loading your pipeline…
      </div>
    );

  const { contacts, deals, activity } = data;
  const people = new Map(contacts.map((contact) => [contact.id, contact]));
  const opportunities = new Map(deals.map((deal) => [deal.id, deal]));
  const term = search.trim().toLowerCase();
  const matches = (contact: Contact | undefined, ...words: (string | undefined)[]) =>
    [contact?.name, contact?.company, contact?.email, ...words].some((text) => text?.toLowerCase().includes(term));
  const results = deals.filter((deal) => matches(people.get(deal.contactId), deal.title, deal.nextStep));
  const active = results.filter(open);
  const unsuccessful = results.filter((deal) => deal.stage === "Lost");
  const visible = lost ? unsuccessful : results.filter((deal) => deal.stage !== "Lost");
  const matchingContacts = contacts.filter((contact) => matches(contact));
  const events = activity.filter((entry) =>
    matches(people.get(entry.contactId), entry.message, entry.author, opportunities.get(entry.dealId ?? 0)?.title),
  );
  // Keep the revision from when editing started, even if a retry refreshes the pipeline.
  const currentDeal = panel?.type === "deal" ? panel.deal : undefined;
  const currentPerson = panel?.type === "contact" ? panel.person : undefined;
  const refreshError = loadError && (
    <p role="alert">
      <span>Couldn’t refresh your pipeline. {loadError}</span>
      <button
        type="button"
        className="crm-text"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await refresh();
          setBusy(false);
        }}
      >
        Try again
      </button>
    </p>
  );

  function newDeal(stage: Stage = "Qualified") {
    show(contacts.length ? { type: "deal", stage } : { type: "contact", startDeal: true });
  }
  function editDeal(deal: Deal) {
    show({ type: "deal", deal });
  }
  function editContact(id: number) {
    show({ type: "contact", person: people.get(id) });
  }
  function savePerson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    void write(
      "saveContact",
      { ...fields, id: currentPerson?.id ?? 0, revision: currentPerson?.revision ?? 0 },
      ({ id }: { id: number }) => {
        if (panel?.type === "contact" && panel.startDeal) show({ type: "deal", contactId: id });
        else navigate("Contacts");
      },
    );
  }
  function saveOpportunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const stage = fields.get("stage");
    const amount = String(fields.get("amount")).trim();
    if (!/^\d+(\.\d{1,2})?$/.test(amount)) return setError("Enter a dollar amount with up to two decimal places.");
    void write(
      "saveDeal",
      {
        id: currentDeal?.id ?? 0,
        revision: currentDeal?.revision ?? 0,
        contactId: Number(fields.get("contactId")),
        title: fields.get("title"),
        stage,
        cents: Math.round(Number(amount) * 100),
        nextStep: fields.get("nextStep"),
      },
      () => {
        navigate("Deals");
        setLost(stage === "Lost");
        const next = board.find((name) => name === stage);
        if (next) setMobileStage(next);
      },
    );
  }

  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentDeal) return;
    const form = event.currentTarget;
    const dealId = currentDeal.id;
    const body = String(new FormData(form).get("note"));
    if (pendingNote.current?.dealId !== dealId || pendingNote.current.body !== body) {
      pendingNote.current = { dealId, body, requestId: crypto.randomUUID() };
    }
    void write("addNote", pendingNote.current, () => {
      pendingNote.current = null;
      form.reset();
    });
  }

  function history(entries: Event[], links: boolean) {
    return (
      <ol className="crm-log">
        {entries.map((entry) => {
          const deal = opportunities.get(entry.dealId ?? 0);
          const person = people.get(entry.contactId);
          const date = new Date(entry.at.includes("T") ? entry.at : `${entry.at.replace(" ", "T")}Z`);
          return (
            <li key={entry.id}>
              {entry.isNote ? <MessageSquare size={16} /> : <Activity size={16} />}
              <div>
                {links && (
                  <button
                    type="button"
                    className="crm-text"
                    onClick={() => (deal ? editDeal(deal) : editContact(entry.contactId))}
                  >
                    {deal ? deal.title : person?.name} · {person?.company}
                    <ArrowUpRight size={14} />
                  </button>
                )}
                <p>{entry.message}</p>
                <small>
                  {entry.author} · {date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                </small>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }
  function card(deal: Deal) {
    const person = people.get(deal.contactId);
    return (
      <button
        type="button"
        key={deal.id}
        className="crm-card"
        onClick={() => editDeal(deal)}
        draggable={!busy}
        onDragStart={(event) => {
          event.dataTransfer.setData("application/x-orbit", String(deal.id));
          event.dataTransfer.effectAllowed = "move";
        }}
        onDragEnd={() => setOver(null)}
      >
        {person && (
          <span className="crm-card-head">
            <Mark contact={person} />
            <span>{person.company}</span>
          </span>
        )}
        <strong>{deal.title}</strong>
        <span className="crm-amount">{money(deal.cents)}</span>
        {deal.nextStep && (
          <span className="crm-next">
            <ArrowRight size={14} />
            {deal.nextStep}
          </span>
        )}
      </button>
    );
  }
  const action = view === "Contacts" ? "New contact" : "New deal";
  return (
    <div className="crm">
      <header className="crm-header">
        <Brand />
        <nav aria-label="Workspace">
          {pages.map((label) => {
            const Icon = pageIcons[label];
            return (
              <button
                type="button"
                key={label}
                aria-current={label === view ? "page" : undefined}
                onClick={() => navigate(label)}
              >
                <Icon size={17} />
                {label}
              </button>
            );
          })}
        </nav>
        <span className="crm-user" title={name}>
          {name.slice(0, 2).toUpperCase()}
        </span>
      </header>
      <main className="crm-main">
        <section className="crm-tools">
          <h1>{view === "Deals" ? "Sales pipeline" : view}</h1>
          <label className="crm-search">
            <Search size={16} />
            <input
              type="search"
              aria-label="Search"
              placeholder={`Search ${view.toLowerCase()}`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          {view !== "Activity" && (
            <button
              type="button"
              className="crm-primary"
              onClick={() => (view === "Contacts" ? show({ type: "contact" }) : newDeal())}
            >
              <Plus size={17} />
              {action}
            </button>
          )}
        </section>
        {error && !panel && <p role="alert">{error}</p>}
        {!panel && refreshError}
        {!contacts.length ? (
          <section className="crm-empty">
            <Users size={32} />
            <h2>Add your first contact</h2>
            <p>Attach deals to a person so every conversation stays with the right company.</p>
            <button
              type="button"
              className="crm-primary"
              onClick={() => show({ type: "contact", startDeal: true })}
            >
              Add contact and deal
            </button>
            <button
              type="button"
              className="crm-text"
              disabled={busy}
              onClick={() => write("loadSample", {}, () => navigate("Deals"))}
            >
              <Sparkles size={16} />
              Load sample pipeline
            </button>
          </section>
        ) : (
          <>
            {view === "Deals" && (
              <>
                <div className="crm-summary">
                  <span>
                    {lost
                      ? `${unsuccessful.length} lost · ${value(unsuccessful)}`
                      : `${active.length} open · ${value(active)} in play`}
                  </span>
                  <button type="button" className="crm-text" onClick={() => setLost(!lost)}>
                    {lost ? (
                      <>
                        <ArrowLeft size={14} />
                        Back to pipeline
                      </>
                    ) : (
                      <>
                        Lost ({unsuccessful.length}) <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </div>
                {!lost && !term && (
                  <fieldset className="crm-stages" aria-label="Show stage">
                    {board.map((name) => (
                      <button
                        type="button"
                        key={name}
                        aria-pressed={name === mobileStage}
                        onClick={() => setMobileStage(name)}
                      >
                        {name}
                      </button>
                    ))}
                  </fieldset>
                )}
                {term && !visible.length ? (
                  <p className="crm-none">No matching deals in this view.</p>
                ) : (
                  <div className={lost ? "crm-lost" : "crm-board"}>
                    {lost ? (
                      visible.length ? (
                        visible.map(card)
                      ) : (
                        <p className="crm-none">No lost deals.</p>
                      )
                    ) : (
                      board.map((stage) => {
                        const items = visible.filter((deal) => deal.stage === stage);
                        if (term && !items.length) return null;
                        const Icon = statusIcons[stage];
                        return (
                          <section
                            className="crm-lane"
                            aria-label={stage}
                            key={stage}
                            data-over={over === stage}
                            data-show={!!term || mobileStage === stage}
                            onDragOver={(event) => {
                              if (!event.dataTransfer.types.includes("application/x-orbit")) return;
                              event.preventDefault();
                              setOver(stage);
                            }}
                            onDrop={(event) => {
                              event.preventDefault();
                              setOver(null);
                              const deal = opportunities.get(
                                Number(event.dataTransfer.getData("application/x-orbit")),
                              );
                              if (!deal || deal.stage === stage) return;
                              const { id, revision, title, cents, contactId, nextStep } = deal;
                              void write(
                                "saveDeal",
                                { id, revision, title, cents, contactId, nextStep, stage },
                                () => {},
                              );
                            }}
                          >
                            <div className="crm-lane-title">
                              <Icon size={17} data-stage={stage} />
                              <h2>{stage}</h2>
                              <span>{items.length}</span>
                              <button
                                type="button"
                                className="crm-icon"
                                aria-label={`Add deal in ${stage}`}
                                onClick={() => newDeal(stage)}
                              >
                                <Plus size={17} />
                              </button>
                            </div>
                            <div className="crm-subtotal">{value(items)}</div>
                            {items.map(card)}
                            {!items.length && (
                              <button type="button" className="crm-add" onClick={() => newDeal(stage)}>
                                <Plus size={15} />
                                Add deal
                              </button>
                            )}
                          </section>
                        );
                      })
                    )}
                  </div>
                )}
              </>
            )}
            {view === "Contacts" && (
              <div className="crm-directory">
                {matchingContacts.map((person) => {
                  const related = deals.filter((deal) => deal.contactId === person.id);
                  return (
                    <button type="button" key={person.id} onClick={() => editContact(person.id)}>
                      <Mark contact={person} />
                      <strong>{person.company}</strong>
                      <span>{person.name}</span>
                      <span>{person.email}</span>
                      <small>{related.length === 1 ? "1 deal" : `${related.length} deals`}</small>
                      <ArrowUpRight size={16} />
                    </button>
                  );
                })}
                {!matchingContacts.length && <p className="crm-none">No matching contacts.</p>}
              </div>
            )}
            {view === "Activity" &&
              (events.length ? history(events, true) : <p className="crm-none">No matching activity.</p>)}
          </>
        )}
      </main>
      <Dialog.Root
        open={!!panel}
        onOpenChange={(next) => {
          if (!next && !busy) show(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="crm-shade" />
          <Dialog.Popup className="crm crm-drawer" aria-describedby={undefined}>
            <div className="crm-drawer-heading">
              <Dialog.Title>
                {panel?.type === "contact"
                  ? currentPerson
                    ? "Edit contact"
                    : "New contact"
                  : currentDeal
                    ? "Edit deal"
                    : "New deal"}
              </Dialog.Title>
              <Dialog.Close className="crm-icon" aria-label="Close" disabled={busy}>
                <X size={20} />
              </Dialog.Close>
            </div>
            {panel?.type === "contact" && (
              <fieldset disabled={busy}>
                <form key={currentPerson?.id ?? "new-contact"} onSubmit={savePerson}>
                  <label>
                    Full name
                    <input name="name" required maxLength={100} defaultValue={currentPerson?.name} />
                  </label>
                  <label>
                    Company
                    <input name="company" required maxLength={100} defaultValue={currentPerson?.company} />
                  </label>
                  <label>
                    Email
                    <input
                      name="email"
                      type="email"
                      required
                      maxLength={191}
                      defaultValue={currentPerson?.email}
                    />
                  </label>
                  <button type="submit" className="crm-primary">
                    {panel.startDeal ? "Continue to deal" : "Save contact"}
                  </button>
                </form>
                {currentPerson && (
                  <>
                    <div className="crm-related">
                      <h3>Deals</h3>
                      <button
                        type="button"
                        className="crm-text"
                        onClick={() => show({ type: "deal", contactId: currentPerson.id })}
                      >
                        <Plus size={16} />
                        New deal
                      </button>
                    </div>
                    {deals
                      .filter((deal) => deal.contactId === currentPerson.id)
                      .map((deal) => (
                        <button type="button" className="crm-link" key={deal.id} onClick={() => editDeal(deal)}>
                          {deal.title} · {deal.stage}
                          <ArrowUpRight size={15} />
                        </button>
                      ))}
                  </>
                )}
              </fieldset>
            )}
            {panel?.type === "deal" && (
              <fieldset disabled={busy}>
                <form key={currentDeal?.id ?? "new-deal"} onSubmit={saveOpportunity}>
                  <label>
                    Deal name
                    <input name="title" required maxLength={120} defaultValue={currentDeal?.title} />
                  </label>
                  <label>
                    Contact
                    <select
                      aria-label="Contact"
                      name="contactId"
                      required
                      defaultValue={currentDeal?.contactId ?? panel.contactId ?? ""}
                    >
                      <option value="" disabled>
                        Choose a contact
                      </option>
                      {contacts.map((person) => (
                        <option value={person.id} key={person.id}>
                          {person.name} · {person.company}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="crm-pair">
                    <label>
                      Value (USD)
                      <input
                        name="amount"
                        type="text"
                        inputMode="decimal"
                        required
                        defaultValue={currentDeal ? currentDeal.cents / 100 : ""}
                      />
                    </label>
                    <label>
                      Stage
                      <select
                        aria-label="Stage"
                        name="stage"
                        defaultValue={currentDeal?.stage ?? panel.stage ?? "Qualified"}
                      >
                        {stages.map((stage) => (
                          <option key={stage}>{stage}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label>
                    Next step (optional)
                    <input name="nextStep" maxLength={160} defaultValue={currentDeal?.nextStep} />
                  </label>
                  <button type="submit" className="crm-primary">
                    {currentDeal ? "Save changes" : "Create deal"}
                  </button>
                </form>
                {currentDeal && (
                  <>
                    <h3>Activity</h3>
                    <form onSubmit={saveNote}>
                      <textarea
                        aria-label="Note"
                        name="note"
                        rows={2}
                        placeholder="Add a note…"
                        required
                        maxLength={2000}
                      />
                      <button type="submit" className="crm-secondary">
                        Add note
                      </button>
                    </form>
                    {history(
                      activity.filter((entry) => entry.dealId === currentDeal.id),
                      false,
                    )}
                  </>
                )}
              </fieldset>
            )}
            {error && <p role="alert">{error}</p>}
            {refreshError}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
