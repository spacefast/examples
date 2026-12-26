import { Dialog } from "@base-ui/react/dialog";
import { Switch } from "@base-ui/react/switch";
import { AlignLeft, ArrowDown, ArrowUp, Check, ChevronRight, CircleDot, Mail, Plus, Star, TextCursorInput, Trash2, X } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";

import { mutate } from "./client";
import { describe } from "./model";
import type { Question, Sheet } from "./model";

const answerTypes: Question["kind"][] = ["text", "email", "paragraph", "choice", "rating"];
const kinds = {
  text: { label: "Short answer", Icon: TextCursorInput },
  email: { label: "Email", Icon: Mail },
  paragraph: { label: "Long answer", Icon: AlignLeft },
  choice: { label: "Multiple choice", Icon: CircleDot },
  rating: { label: "Rating", Icon: Star },
};

function EditQuestion({ question, save, close }: {
  question?: Question;
  save: (q: Question) => void;
  close: () => void;
}) {
  const [kind, setKind] = useState(question?.kind ?? "text");
  const [label, setLabel] = useState(question?.label ?? "");
  const [required, setRequired] = useState(question?.required ?? false);
  const [lines, setLines] = useState(question?.options.join("\n") ?? "");
  const [error, setError] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!label.trim()) return setError("Enter a question.");
    const options = kind === "choice" ? lines.split("\n").map(x => x.trim()).filter(Boolean) : [];
    if (kind === "choice" && (options.length < 2 || options.length > 12 || options.some(x => x.length > 80) ||
        new Set(options).size !== options.length)) {
      return setError("Enter 2 to 12 different choices, up to 80 characters each.");
    }
    save({ key: question?.key ?? crypto.randomUUID(), kind, label: label.trim(), required, options });
  }

  return <Dialog.Root open onOpenChange={open => { if (!open) close(); }}>
    <Dialog.Portal>
      <Dialog.Backdrop className="fold-backdrop" />
      <Dialog.Popup className="fold fold-modal">
        <div className="fold-row">
          <Dialog.Title>{question ? "Edit question" : "Add a question"}</Dialog.Title>
          <Dialog.Close className="icon-btn" aria-label="Close"><X /></Dialog.Close>
        </div>
        <form onSubmit={submit}>
          <label>Question
            <input maxLength={140} required value={label} onChange={event => setLabel(event.target.value)} />
          </label>
          <fieldset>
            <legend>Answer type</legend>
            <div className="types">
              {answerTypes.map(id => {
                const { label, Icon } = kinds[id];
                return <button key={id} type="button" aria-pressed={kind === id}
                  onClick={() => setKind(id)}><Icon />{label}</button>;
              })}
            </div>
          </fieldset>
          {kind === "choice" && <label>Choices, one per line
            <textarea required rows={4} value={lines} onChange={event => setLines(event.target.value)} />
          </label>}
          <div className="fold-row">
            <label htmlFor="required">Required</label>
            <Switch.Root id="required" className="require-switch" checked={required} onCheckedChange={setRequired}>
              <Switch.Thumb />
            </Switch.Root>
          </div>
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="primary">{question ? "Apply changes" : "Add question"}</button>
        </form>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function Builder({ sheet, change }: { sheet: Sheet; change: (sheet: Sheet) => void }) {
  const [editing, setEditing] = useState<number | null>(null);
  const { questions } = sheet;
  function move(from: number, to: number) {
    const next = [...questions];
    next.splice(to, 0, ...next.splice(from, 1));
    change({ ...sheet, questions: next });
  }
  return <section className="inspector" aria-label="Form editor">
    <label>Form title
      <input maxLength={100} value={sheet.title} placeholder="Untitled form"
        onChange={event => change({ ...sheet, title: event.target.value })} />
    </label>
    <label>Description
      <textarea maxLength={500} value={sheet.description} rows={3} placeholder="Tell people what to expect"
        onChange={event => change({ ...sheet, description: event.target.value })} />
    </label>
    <div className="fold-row">
      <h2>Questions <span>{questions.length}</span></h2>
      <button className="quiet" disabled={questions.length >= 20} onClick={() => setEditing(questions.length)}><Plus />Add question</button>
    </div>
    {!questions.length && <p className="muted">Add a question to start building your form.</p>}
    <ol className="questions">
      {questions.map((q, index) => {
        const { label, Icon } = kinds[q.kind];
        return <li key={q.key}>
          <button className="edit-q" onClick={() => setEditing(index)} aria-label={`Edit ${q.label}`}>
            <span className="kind-icon"><Icon /></span>
            <span className="q-copy"><strong>{q.label}{q.required && <em> *</em>}</strong><small>{label}</small></span>
            <ChevronRight className="pencil" />
          </button>
          <div className="q-tools">
            <button className="icon-btn" disabled={index === 0} title="Move up" aria-label={`Move ${q.label} up`}
              onClick={() => move(index, index - 1)}><ArrowUp /></button>
            <button className="icon-btn" disabled={index === questions.length - 1} title="Move down" aria-label={`Move ${q.label} down`}
              onClick={() => move(index, index + 1)}><ArrowDown /></button>
            <button className="icon-btn remove" title="Remove from form" aria-label={`Remove ${q.label}`}
              onClick={() => change({ ...sheet, questions: questions.filter(item => item.key !== q.key) })}><Trash2 /></button>
          </div>
        </li>;
      })}
    </ol>
    {editing !== null && <EditQuestion question={questions[editing]} close={() => setEditing(null)}
      save={q => {
        const next = [...questions];
        next[editing] = q;
        change({ ...sheet, questions: next });
        setEditing(null);
      }} />}
  </section>;
}

export function Survey({ sheet, live }: { sheet: Sheet; live?: { formId: number; version: number } }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [submissionId] = useState(() => crypto.randomUUID());

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!live || busy) return;
    const data = new FormData(event.currentTarget);
    const values = sheet.questions.map(q => String(data.get(q.key) ?? ""));
    setBusy(true);
    setError("");
    try {
      await mutate("submitForm", { id: live.formId, version: live.version, values, submissionId });
      setDone(true);
    } catch (reason) {
      setError(describe(reason));
    } finally {
      setBusy(false);
    }
  }

  if (done) return <article className="paper received" role="status">
    <Check /><h1>Response received</h1><p>Thanks for filling out {sheet.title}.</p>
  </article>;

  return <article className="paper">
    <h1>{sheet.title || "Untitled form"}</h1>
    {sheet.description && <p className="intro">{sheet.description}</p>}
    <form onSubmit={send}>
      {sheet.questions.map(q => {
        const caption = <>{q.label}{q.required && <em aria-hidden="true"> *</em>}</>;
        if (q.kind === "choice" || q.kind === "rating") {
          const values = q.kind === "rating" ? ["1", "2", "3", "4", "5"] : q.options;
          return <fieldset key={q.key}>
            <legend>{caption}</legend>
            <div className={q.kind}>
              {values.map(value =>
                <label key={value}>
                  <input type="radio" name={q.key} required={q.required} value={value} />
                  <span>{value}</span>
                </label>)}
            </div>
          </fieldset>;
        }
        return <label key={q.key}>
          <span>{caption}</span>
          {q.kind === "paragraph" ? <textarea name={q.key} required={q.required} rows={3} maxLength={2000} /> :
            <input name={q.key} required={q.required} type={q.kind} maxLength={200} />}
        </label>;
      })}
      {error && <p role="alert">{error}</p>}
      <button className="primary" type="submit" disabled={!live || busy}>{busy ? "Sending…" : "Submit response"}</button>
    </form>
  </article>;
}
