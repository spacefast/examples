import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import {
  Archive,
  ArchiveRestore,
  ArrowUp,
  Check,
  ChevronDown,
  CircleCheck,
  CircleDashed,
  Download,
  FileImage,
  FileText,
  FolderOpen,
  LockKeyhole,
  Maximize2,
  MessageSquare,
  PencilLine,
  Plus,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { mutate, query, type AppProps } from "./client";
import { makeProof } from "./example";
import { beginTransfer, receiveFile, readReceipt, saveReceipt, type Transfer } from "./transfer";

type Room = { id: number; title: string; client: string; account: number; archived: boolean };
type Directory = { projects: Room[]; people: { account: number; label: string }[] };
type Outcome = "pending" | "approved" | "changes";
type Proof = { id: number; title: string; outcome: Outcome; createdAt: string };
type Entry = {
  id: number;
  kind: "comment" | "approved" | "changes";
  sender: string;
  message: string;
  createdAt: string;
};
type Detail = {
  outcome: Outcome;
  filename: string;
  mime: string;
  size: number;
  url: string;
  messages: Entry[];
};
type Selection = { project?: number; proof?: number };
type Pending = { fileId: number; title: string };
type Workspace = Directory & { pending: Pending[]; room?: Room; list: Proof[]; selected?: Proof; detail?: Detail };
type Panel = "project" | "upload" | "approved" | "changes" | "archive" | "preview";

const labels = { approved: "Approved", changes: "Changes requested", pending: "Awaiting review" };
const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);
const when = (value: string) =>
  new Date(value).toLocaleString("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Please try again.";

function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="avatar">
      {name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}

function Status({ outcome }: { outcome: Outcome }) {
  const Icon = outcome === "approved" ? CircleCheck : outcome === "changes" ? PencilLine : CircleDashed;
  return (
    <span className={`status ${outcome}`}>
      <Icon size={15} />
      {labels[outcome]}
    </span>
  );
}

function locationIds(): Selection {
  const params = new URLSearchParams(location.search);
  return { project: Number(params.get("project")), proof: Number(params.get("proof")) };
}

async function loadWorkspace({ project, proof }: Selection, editorId?: number): Promise<Workspace> {
  const directory = await query<Directory>("directory");
  const room =
    directory.projects.find((item) => item.id === project) ??
    directory.projects.find((item) => !item.archived) ??
    directory.projects[0];
  const list = room ? await query<Proof[]>("readProject", { roomId: room.id }) : [];
  const selected = list.find((item) => item.id === proof) ?? list[0];
  const detail = selected ? await query<Detail>("readProof", { deliveryId: selected.id }) : undefined;
  const pending = room && editorId ? await query<Pending[]>("pendingProofs", {
    roomId: room.id, receipt: readReceipt(editorId, room.id),
  }) : [];
  return { ...directory, room, list, selected, detail, pending };
}

export function App({ user, loginUrl }: AppProps) {
  const staff = user?.role === "admin" || user?.role === "editor";
  const [workspace, setWorkspace] = useState<Workspace>();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [resume, setResume] = useState<Pending>();
  const transfer = useRef<Transfer | null>(null);
  const draft = useRef<{ key: string; id: string } | null>(null);
  const request = useRef(0);
  const { projects = [], people = [], room, list = [], selected, detail, pending = [] } = workspace ?? {};

  const thread = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [selected?.id, detail?.messages[0]?.id]);

  async function load(ids: Selection, remember = false) {
    const current = ++request.current;
    setError("");
    setBusy(true);
    try {
      const next = await loadWorkspace(ids, staff ? user?.id : undefined);
      if (current !== request.current) return;
      setWorkspace(next);
      if (next.selected?.id !== selected?.id) setMessage("");
      const url = new URL(location.href);
      url.searchParams.delete("project");
      url.searchParams.delete("proof");
      if (next.room) url.searchParams.set("project", String(next.room.id));
      if (next.selected) url.searchParams.set("proof", String(next.selected.id));
      if (remember) history.pushState(null, "", url);
      else history.replaceState(null, "", url);
    } catch (reason) {
      if (current === request.current) {
        setWorkspace(undefined);
        setError(errorMessage(reason));
      }
    } finally {
      if (current === request.current) setBusy(false);
    }
  }

  useEffect(() => {
    if (!user) return;
    function openLocation() {
      setPanel(null);
      setMessage("");
      void load(locationIds());
    }
    openLocation();
    window.addEventListener("popstate", openLocation);
    return () => {
      request.current++;
      window.removeEventListener("popstate", openLocation);
    };
  }, [user?.id]);

  function open(next: Panel | null) {
    setError("");
    setPanel(next);
    transfer.current = null;
    setResume(undefined);
  }

  async function save(change: () => Promise<Selection | void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const ids = await change();
      setPanel(null);
      await load(ids ?? locationIds(), !!ids);
    } catch (reason) {
      setError(errorMessage(reason));
      setBusy(false);
    }
  }

  async function createExample() {
    const add = async (variant: "cover" | "mark" | "label") => {
      const file = await makeProof(variant);
      return receiveFile(await beginTransfer(file));
    };
    const cover = await add("cover");
    const mark = await add("mark");
    const label = await add("label");
    const result = await mutate<{ id: number }>("sampleProject", { cover, mark, label });
    return { project: result.id };
  }

  async function download() {
    if (!selected) return;
    setError("");
    try {
      // Links expire after five minutes. Ask again at download time.
      const fresh = await query<Detail>("readProof", { deliveryId: selected.id });
      location.assign(fresh.url);
    } catch (reason) {
      setError(errorMessage(reason));
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void save(async () => {
      if (panel === "project") {
        const result = await mutate<{ id: number }>("createRoom", {
          account: Number(fields.get("account")),
          title: fields.get("title"),
        });
        return { project: result.id };
      }
      if (!room) return;
      if (panel === "archive") {
        await mutate("setArchive", { roomId: room.id, archived: !room.archived });
        return;
      }
      if (panel === "upload" && user && workspace) {
        let upload = resume;
        if (!upload) {
          const file = fields.get("file");
          const title = String(fields.get("title")).trim();
          if (!title) throw new Error("Enter a file title.");
          if (!(file instanceof File) || !file.size || file.size > 8388608)
            throw new Error("Choose a non-empty file up to 8 MB.");
          if (transfer.current?.file !== file) transfer.current = await beginTransfer(file);
          const fileId = await receiveFile(transfer.current);
          transfer.current = null;
          upload = { title, fileId };
          setResume(upload);
          setWorkspace({ ...workspace, pending: [upload, ...pending] });
          saveReceipt(user.id, room.id, fileId);
        }
        const { fileId, title } = upload;
        try {
          await mutate("prepareProof", { roomId: room.id, title, fileId });
        } catch (reason) {
          throw new Error(`${errorMessage(reason)} Keep this tab open and retry with the uploaded file.`);
        }
        if (readReceipt(user.id, room.id) === fileId) saveReceipt(user.id, room.id, 0);
        const result = await mutate<{ id: number }>("publishProof", { roomId: room.id, fileId });
        return { project: room.id, proof: result.id };
      }
      if (selected) {
        const input = { deliveryId: selected.id, kind: panel ?? "comment", message: fields.get("message") };
        const key = JSON.stringify(input);
        if (draft.current?.key !== key) draft.current = { key, id: crypto.randomUUID() };
        await mutate("postFeedback", { ...input, requestId: draft.current.id });
        draft.current = null;
        if (!panel) setMessage((text) => text === input.message ? "" : text);
      }
    });
  }

  const alert = error && (
    <p className="error" role="alert">
      {error}
    </p>
  );
  const refresh = (
    <button
      type="button"
      className="icon"
      aria-label="Refresh workspace"
      title="Refresh workspace"
      disabled={busy}
      onClick={() => load(locationIds())}
    >
      <RefreshCw size={17} />
    </button>
  );
  const addProject = (
    <button className="button" disabled={busy} onClick={() => open("project")}>
      <Plus size={17} />
      New project
    </button>
  );
  const addProof = (
    <button className="button primary" disabled={busy} onClick={() => open("upload")}>
      <Upload size={16} />
      Share proof
    </button>
  );
  const archiveLabel = room?.archived ? "Restore project" : "Archive project";

  return (
    <div className="room-app">
      <header className="bar">
        <div className="brand">
          <svg width="29" height="29" viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
            <path d="M1 7 19 1v6L1 13zm0 9 18-6v6L1 22zm0 9 18-6v6L1 31zM22 1l9 6v18l-9-6z" />
          </svg>
          Proofroom
        </div>
        {user && (
          <>
            {projects.length > 0 && (
              <Menu.Root>
                <Menu.Trigger className="project-picker" disabled={busy}>
                  Projects <ChevronDown size={16} />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner align="start" sideOffset={8} className="menu-layer">
                    <Menu.Popup className="room-menu">
                      {projects.map((project) => (
                        <Menu.Item
                          key={project.id}
                          className="menu-item"
                          onClick={() => load({ project: project.id }, true)}
                        >
                          <span>
                            {project.title}
                            <small>
                              {project.client}
                              {project.archived ? " (archived)" : ""}
                            </small>
                          </span>
                          {room?.id === project.id && <Check size={16} />}
                        </Menu.Item>
                      ))}
                      {staff && (
                        <Menu.Item className="menu-item" onClick={() => open("project")}>
                          <Plus size={16} />
                          New project
                        </Menu.Item>
                      )}
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            )}
            <div className="account">
              {refresh}
              <span className="person">{user.name}</span>
              <Avatar name={user.name} />
            </div>
          </>
        )}
      </header>
      <main>
        {!panel && alert}
        {!user ? (
          <section className="entry">
            <LockKeyhole />
            <h1>Review your project</h1>
            <p>Sign in to see private files, leave feedback and approve the next design.</p>
            <a className="button primary" href={loginUrl}>
              Sign in
            </a>
          </section>
        ) : !workspace ? (
          <p className="entry" role="status">
            {busy ? "Opening workspace…" : "Refresh the workspace to try again."}
          </p>
        ) : !room ? (
          <section className="entry">
            <FolderOpen />
            {staff ? (
              <>
                <h1>Start a client project</h1>
                <p>
                  Ask your client to sign in here and request access. Then share a proof with their account.
                </p>
                <div className="actions">
                  {addProject}
                  <button
                    type="button"
                    className="button primary"
                    disabled={busy}
                    onClick={() => save(createExample)}
                  >
                    {busy ? "Working…" : "Create sample project"}
                  </button>
                </div>
              </>
            ) : people.length ? (
              <>
                <h1>Access requested</h1>
                <p>
                  Confirm your account number <strong>#{user.id}</strong> with the studio. Refresh here when
                  your project is ready.
                </p>
              </>
            ) : (
              <>
                <h1>Join a project</h1>
                <p>Share your name and account number with the studio so they can add you to a project.</p>
                <button
                  type="button"
                  className="button primary"
                  disabled={busy}
                  onClick={() =>
                    save(async () => {
                      await mutate("registerClient");
                    })
                  }
                >
                  Request access
                </button>
              </>
            )}
          </section>
        ) : (
          <>
            <div className="heading">
              <div>
                <div className="client">
                  {room.client} {room.account === 0 && <span>Sample</span>}
                  {room.archived && <span>Archived</span>}
                </div>
                <h1>{room.title}</h1>
              </div>
              {staff && (
                <div className="actions">
                  <button
                    className="icon"
                    title={archiveLabel}
                    aria-label={archiveLabel}
                    disabled={busy}
                    onClick={() => open("archive")}
                  >
                    {room.archived ? <ArchiveRestore size={18} /> : <Archive size={18} />}
                  </button>
                  {!room.archived && addProof}
                </div>
              )}
            </div>
            {pending.map((upload) => (
              <div className="pending-upload" key={upload.fileId}>
                <span>Private upload · {upload.title}</span>
                {room.archived ? <span>Restore to share</span> : (
                  <button className="button" disabled={busy} onClick={() => {
                    open("upload");
                    setResume(upload);
                  }}>Resume sharing</button>
                )}
              </div>
            ))}
            {!selected || !detail ? (
              <section className="entry">
                <FileImage />
                <h2>No proofs yet</h2>
                <p>
                  {staff && !room.archived
                    ? "Share a PDF or image to start the review."
                    : "Files shared by the studio will appear here."}
                </p>
              </section>
            ) : (
              <div className="workspace">
                <aside className="proofs">
                  <h2>
                    Files <span>{list.length}</span>
                  </h2>
                  <nav aria-label="Project files">
                    {list.map((proof) => (
                      <button
                        key={proof.id}
                        disabled={busy}
                        aria-current={proof.id === selected.id ? "page" : undefined}
                        onClick={() => load({ project: room.id, proof: proof.id }, true)}
                      >
                        <span>{proof.title}</span>
                        <Status outcome={proof.outcome} />
                      </button>
                    ))}
                  </nav>
                </aside>
                <label className="file-picker">
                  <span>Files ({list.length})</span>
                  <select
                    aria-label="Project files"
                    value={selected.id}
                    disabled={busy}
                    onChange={(event) => load({ project: room.id, proof: Number(event.target.value) }, true)}
                  >
                    {list.map((proof) => (
                      <option key={proof.id} value={proof.id}>
                        {proof.title} ({labels[proof.outcome]})
                      </option>
                    ))}
                  </select>
                </label>
                <section className="proof">
                  <div className="proof-heading">
                    <h2>{selected.title}</h2>
                    <div className="actions">
                      {detail.mime.startsWith("image/") && (
                        <button
                          className="icon"
                          aria-label="Enlarge preview"
                          title="Enlarge preview"
                          onClick={() => open("preview")}
                        >
                          <Maximize2 size={17} />
                        </button>
                      )}
                      <button
                        className="icon"
                        aria-label="Download file"
                        title="Download file"
                        onClick={download}
                      >
                        <Download size={18} />
                      </button>
                    </div>
                  </div>
                  {detail.mime.startsWith("image/") ? (
                    <button
                      className="art"
                      type="button"
                      onClick={() => open("preview")}
                      aria-label="Inspect image"
                    >
                      <img src={detail.url} referrerPolicy="no-referrer" alt={selected.title} />
                    </button>
                  ) : (
                    <button className="art pdf" type="button" onClick={download}>
                      <FileText size={46} />
                      Download PDF
                    </button>
                  )}
                  <div className="fileinfo">
                    <span>{detail.filename}</span>
                    <span>{size(detail.size)}</span>
                  </div>
                  {!staff && !room.archived && detail.outcome === "pending" && (
                    <div className="actions review">
                      <button className="button" disabled={busy} onClick={() => open("changes")}>
                        Request changes
                      </button>
                      <button className="button primary" disabled={busy} onClick={() => open("approved")}>
                        <Check size={17} />
                        Approve
                      </button>
                    </div>
                  )}
                </section>
                <section className="discussion">
                  <h2>
                    <MessageSquare size={17} />
                    Discussion
                  </h2>
                  <div className="thread" aria-live="polite" ref={thread}>
                    {detail.messages.length ? (
                      detail.messages
                        .slice()
                        .reverse()
                        .map((entry) => (
                          <article key={entry.id}>
                            <Avatar name={entry.sender} />
                            <div>
                              <strong>{entry.sender}</strong>
                              <time dateTime={entry.createdAt}>{when(entry.createdAt)}</time>
                              {entry.kind !== "comment" && <Status outcome={entry.kind} />}
                              {entry.message && <p>{entry.message}</p>}
                            </div>
                          </article>
                        ))
                    ) : (
                      <p className="quiet">Start a conversation about this file.</p>
                    )}
                  </div>
                  {!room.archived && (
                    <form onSubmit={submit} className="message-box">
                      <textarea
                        rows={3}
                        name="message"
                        aria-label="Message"
                        value={message}
                        maxLength={2000}
                        onChange={(event) => setMessage(event.target.value)}
                        required
                        placeholder="Write a message…"
                      />
                      <button
                        className="icon"
                        type="submit"
                        disabled={busy || !message.trim()}
                        aria-label="Send message"
                        title="Send message"
                      >
                        <ArrowUp size={19} />
                      </button>
                    </form>
                  )}
                </section>
              </div>
            )}
          </>
        )}
      </main>
      <Dialog.Root
        open={panel !== null}
        onOpenChange={(value) => {
          if (!value && !busy) open(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="room-backdrop" />
          <Dialog.Popup className={panel === "preview" ? "room-modal expanded" : "room-modal"}>
            <Dialog.Title>
              {panel === "project"
                ? "New project"
                : panel === "upload"
                  ? "Share proof"
                  : panel === "archive"
                    ? archiveLabel
                    : panel === "approved"
                      ? "Approve this file?"
                      : panel === "changes"
                        ? "Request changes"
                        : selected?.title}
            </Dialog.Title>
            <Dialog.Close className="icon" aria-label="Close dialog" disabled={busy}>
              <X size={18} />
            </Dialog.Close>
            {panel === "preview" && detail ? (
              <img src={detail.url} alt={selected?.title} referrerPolicy="no-referrer" />
            ) : (
              <form onSubmit={submit}>
                {panel === "project" &&
                  (people.length ? (
                    <>
                      <label>
                        Project title
                        <input required maxLength={90} name="title" />
                      </label>
                      <label>
                        Client
                        <select required name="account" defaultValue="">
                          <option value="" disabled>
                            Choose an account
                          </option>
                          {people.map((person) => (
                            <option key={person.account} value={person.account}>
                              {person.label} (#{person.account})
                            </option>
                          ))}
                        </select>
                      </label>
                      <p>Verify the account number with your client before sharing files.</p>
                    </>
                  ) : (
                    <p>Ask a client to sign in and request access, then refresh your workspace.</p>
                  ))}
                {panel === "upload" && resume && (
                  <p>Share “{resume.title}” with {room?.client} in {room?.title}? This will reuse the uploaded file.</p>
                )}
                {panel === "upload" && !resume && (
                  <>
                    <p>Share a new file with {room?.client}. Each proof has its own discussion and review.</p>
                    <label>
                      File title
                      <input name="title" required disabled={busy} maxLength={90} />
                    </label>
                    <label>
                      PDF, JPEG, PNG or WebP up to 8 MB
                      <input
                        name="file"
                        type="file"
                        disabled={busy}
                        required
                        accept="application/pdf,image/jpeg,image/png,image/webp"
                      />
                    </label>
                  </>
                )}
                {panel === "archive" && (
                  <p>
                    {room?.archived
                      ? "Give the client access to the project again."
                      : "Hide this project from the client and close the discussion. You can restore it later."}
                  </p>
                )}
                {(panel === "changes" || panel === "approved") && (
                  <>
                    <p>
                      Your decision on “{selected?.title}” is final. The studio can send a new proof for
                      another review.
                    </p>
                    <label>
                      {panel === "changes" ? "What should change?" : "Note (optional)"}
                      <textarea name="message" maxLength={2000} rows={4} required={panel === "changes"} />
                    </label>
                  </>
                )}
                {alert}
                {(panel !== "project" || people.length > 0) && (
                  <button type="submit" className="button primary" disabled={busy}>
                    {busy
                      ? "Saving…"
                      : panel === "project"
                        ? "Create project"
                        : panel === "upload"
                          ? "Share file"
                          : panel === "archive"
                            ? archiveLabel
                            : panel === "approved"
                              ? "Confirm approval"
                              : "Send request"}
                  </button>
                )}
              </form>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
