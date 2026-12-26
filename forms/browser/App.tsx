import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { Tabs } from "@base-ui/react/tabs";
import { Check, ChevronDown, Copy, ExternalLink, Eye, FilePlus2, Link2, Pause, PencilLine, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { client, useLive, useMutation, type AppProps } from "./client";
import { Builder, Survey } from "./Fields";
import { Responses } from "./Responses";
import { blank, describe, example, type Sheet } from "./model";
import type { PublishedFormOutput, Questionnaire, SaveFormInput } from "../sp/_generated/client/types";

function Brand() {
  return <span className="brand">
    <svg viewBox="0 0 32 32" width={32} height={32} aria-hidden="true">
      <path d="M3 5a2 2 0 0 1 2-2h24L16 16H3z" fill="#5842ce"/>
      <path d="M3 16h24l-8 8H3z" fill="#8c7bf0"/>
      <path d="M3 16h13L3 29z" fill="#3a2aab"/>
    </svg>
    Fold
  </span>;
}

function Visitor({ id }: { id: number }) {
  const [sheet, setSheet] = useState<PublishedFormOutput | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    client.actions.publishedForm({ id }).then(result => {
      if (current) setSheet(result);
    }).catch(reason => { if (current) setError(describe(reason)); });
    return () => { current = false; };
  }, [id]);
  return <main className="fold public-sheet">
    {error ? <p role="alert">{error}</p> : sheet ? <Survey sheet={sheet} live={sheet} /> : <p role="status">Opening form…</p>}
    <Brand />
  </main>;
}

function Share({ id, primary }: { id: number; primary: boolean }) {
  const [message, setMessage] = useState("");
  const url = new URL("/", location.origin);
  url.searchParams.set("form", String(id));
  return <Dialog.Root onOpenChange={() => setMessage("")}>
    <Dialog.Trigger className={primary ? "primary" : "secondary"}><Link2 />Share</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="fold-backdrop" />
      <Dialog.Popup className="fold fold-modal">
        <div className="fold-row">
          <Dialog.Title>Share form</Dialog.Title>
          <Dialog.Close className="icon-btn" aria-label="Close"><X /></Dialog.Close>
        </div>
        <Dialog.Description>Anyone with access to this Space can open the published form at this address.</Dialog.Description>
        <input aria-label="Published form URL" value={url.href} readOnly onFocus={event => event.target.select()} />
        <div className="fold-row">
          <a className="quiet" href={url.href} target="_blank" rel="noreferrer">Open form <ExternalLink /></a>
          <button className="primary" onClick={async () => {
            try {
              await navigator.clipboard.writeText(url.href);
              setMessage("Link copied");
            } catch {
              setMessage("Select the address above to copy it.");
            }
          }}><Copy />Copy link</button>
        </div>
        {message && <p role="status">{message}</p>}
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}

type FormInfo = Pick<Questionnaire, "id" | "title" | "version">;
const fresh: FormInfo = { id: 0, version: 0, title: "" };

function Studio({ initial }: { initial: number }) {
  const [library, setLibrary] = useState<FormInfo[]>([]);
  const [form, setForm] = useState(fresh);
  const [sheet, setSheet] = useState(blank);
  const [published, setPublished] = useState(0);
  const count = useLive(form.id ? client.submissions.count({ where: { formId: form.id } }) : null);
  const saveForm = useMutation(client.actions.saveForm);
  const [loading, setLoading] = useState(true);
  const busy = loading || saveForm.pending;
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("build");

  function select(info: FormInfo, edition: Sheet, liveVersion: number) {
    setPublished(liveVersion);
    setForm(info);
    setSheet(edition);
    setDirty(false);
    setError("");
    setTab("build");
    history.replaceState(null, "", info.id ? `?edit=${info.id}` : "/");
  }

  useEffect(() => {
    let current = true;
    async function open() {
      const forms: FormInfo[] = [];
      while (current) {
        const batch = await client.questionnaires.list({ orderBy: { id: "asc" }, limit: 50, offset: forms.length });
        forms.push(...batch);
        if (batch.length < 50) break;
      }
      if (!current) return;
      // Read oldest first so inserts cannot shift an offset between requests.
      setLibrary(forms.reverse());
      const id = initial || forms[0]?.id;
      if (id) {
        const data = await client.actions.readForm({ id });
        if (current) select(data.form, data.edition, data.published);
      }
    }
    open().catch(reason => { if (current) setError(describe(reason)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [initial]);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function switchTo(id: number) {
    if (busy || (dirty && !confirm("Discard unsaved changes?"))) return;
    if (!id) return select(fresh, blank, 0);
    setLoading(true);
    try {
      const data = await client.actions.readForm({ id });
      select(data.form, data.edition, data.published);
    } catch (reason) {
      setError(describe(reason));
    } finally {
      setLoading(false);
    }
  }

  async function save(intent: SaveFormInput["intent"], draft = sheet) {
    if (busy) return;
    if (intent === "close" && !confirm("Stop accepting responses? Past responses will remain available.")) return;
    setError("");
    try {
      const result = await saveForm.mutate({
        id: form.id, version: form.version, title: draft.title, description: draft.description, questions: draft.questions, intent,
      });
      setLibrary([result.form, ...library.filter(f => f.id !== result.form.id)]);
      select(result.form, result.edition, result.published);
    } catch (reason) {
      setError(describe(reason));
    }
  }

  if (busy && !form.id && !dirty) return <main className="fold center"><p role="status">Opening studio…</p></main>;
  const live = Boolean(published);
  const updated = live && form.version === published && !dirty;
  const empty = !form.id && !library.length && !dirty && sheet === blank;
  return <main className="fold">
    <header className="bar">
      <Brand />
      <Menu.Root>
        <Menu.Trigger disabled={busy} className="picker">
          <span>{form.title || "New form"}</span><ChevronDown />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="start" sideOffset={6} className="fold-popover">
            <Menu.Popup className="fold fold-menu">
              <Menu.Item onClick={() => switchTo(0)}><Plus />New form</Menu.Item>
              {live && !updated && <Menu.Item onClick={() => save("close")}><Pause />Close form</Menu.Item>}
              {library.map(item =>
                <Menu.Item key={item.id} onClick={() => switchTo(item.id)}>
                  <span>{item.title}</span>{item.id === form.id && <Check />}
                </Menu.Item>)}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <div className="actions">
        {live && !updated && <Share id={form.id} primary={false} />}
        {!empty && <>
          {!updated && <button className="secondary" onClick={() => save("draft")} disabled={!dirty || busy}>Save draft</button>}
          {updated ? <>
            <button className="secondary" disabled={busy} onClick={() => save("close")}><Pause />Close form</button>
            <Share id={form.id} primary />
          </> :
            <button className="primary" disabled={busy || !sheet.questions.length} onClick={() => save("publish")}>
              {live ? "Publish changes" : "Publish"}
            </button>}
        </>}
      </div>
    </header>
    {error && <p className="banner" role="alert">{error}</p>}
    {count.error && <p className="banner" role="alert">Couldn’t update the response count. {count.error.message}</p>}
    {empty ? <section className="welcome">
      <FilePlus2 /><h1>Create your first form</h1>
      <p>Start from scratch or edit a sample registration form. Both start as private drafts.</p>
      <div className="actions">
        <button className="primary" onClick={() => {setSheet({ ...blank }); setDirty(true);}}>Blank form</button>
        <button className="secondary" onClick={() => save("draft", example)}>Use sample form</button>
      </div>
    </section> :
      <Tabs.Root value={tab} onValueChange={value => setTab(String(value))}>
        <div className="subbar">
          <Tabs.List aria-label="Form workspace">
            <Tabs.Tab value="build"><PencilLine />Build</Tabs.Tab>
            <Tabs.Tab value="preview" className="preview-tab"><Eye />Preview</Tabs.Tab>
            <Tabs.Tab value="responses" disabled={!form.id}>Responses <span>{form.id ? count.data ?? "…" : 0}</span></Tabs.Tab>
          </Tabs.List>
          <p role="status">
            {busy ? "Working…" : dirty ? "Unsaved changes" : !form.id ? "New form" : updated ? "Published" : live ? "Unpublished changes" : "Draft saved"}
          </p>
        </div>
        <Tabs.Panel value="build">
          <div className="workspace">
            <div className="side" inert={busy}>
              <Builder sheet={sheet} change={next => {setSheet(next); setDirty(true); setError("");}} />
            </div>
            <div className="proof"><Survey key={form.id} sheet={sheet} /></div>
          </div>
        </Tabs.Panel>
        <Tabs.Panel value="preview"><div className="proof full"><Survey key={form.id} sheet={sheet} /></div></Tabs.Panel>
        <Tabs.Panel value="responses"><Responses key={form.id} id={form.id} count={count.data} /></Tabs.Panel>
      </Tabs.Root>}
  </main>;
}

export function App({ user, loginUrl }: AppProps) {
  const params = new URLSearchParams(location.search);
  if (params.has("form")) return <Visitor id={Number(params.get("form"))} />;
  if (user?.role !== "admin" && user?.role !== "editor") {
    return <main className="fold center">
      <section className="welcome">
        <Brand /><h1>Form studio</h1>
        <p>{user ? "Ask a Space editor for access to manage forms." : "Sign in as an editor to create forms and review responses."}</p>
        {!user && <a className="primary" href={loginUrl}>Sign in</a>}
      </section>
    </main>;
  }
  return <Studio initial={Number(params.get("edit")) || 0} />;
}
