import { Download, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { client } from "./client";
import { describe } from "./model";
import type { Submission } from "../sp/_generated/client/types";

type Answer = Submission["answers"][number];

// A renamed or retyped question gets a separate column. Reordering it does not.
function column(answer: Answer) {
  return JSON.stringify([answer.key, answer.label, answer.kind]);
}

function csvCell(value: string) {
  const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function download(id: number, rows: Submission[], questions: Map<string, Answer>) {
  const lines = [
    ["Response", "Version", "Submitted (UTC)", ...Array.from(questions.values(), q => q.label)],
    ...rows.map(row => {
      const byColumn = new Map(row.answers.map(a => [column(a), a.value]));
      return [String(row.id), String(row.version), row.createdAt, ...Array.from(questions.keys(), key => byColumn.get(key) ?? "")];
    }),
  ];
  const csv = lines.map(line => line.map(csvCell).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `form-${id}-responses.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function Breakdown({ question, rows }: { question: Answer; rows: Submission[] }) {
  const key = column(question);
  const answers = rows.flatMap(row => row.answers.filter(a => column(a) === key));
  const values = answers.map(a => a.value).filter(Boolean);
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return <section className="breakdown">
    <strong>{question.label}</strong>
    <p>{values.length} of {answers.length} answered
      {question.kind === "rating" && values.length > 0 &&
        ` · ${(values.reduce((sum, n) => sum + Number(n), 0) / values.length).toFixed(1)} out of 5`}
    </p>
    {(question.kind === "choice" || question.kind === "rating") &&
      Array.from(counts, ([value, count]) => <div key={value} className="metric">
        <span>{value}</span><progress max={values.length} value={count} /><b>{count}</b>
      </div>)}
  </section>;
}

export function Responses({ id, count }: { id: number; count: number | undefined }) {
  const [rows, setRows] = useState<Submission[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let current = true;
    async function read() {
      const entries: Submission[] = [];
      while (current) {
        const batch = await client.submissions.list({
          where: { formId: id }, orderBy: { id: "asc" }, limit: 50, offset: entries.length,
        });
        entries.push(...batch);
        if (batch.length < 50) break;
      }
      if (current) setRows(entries.reverse());
    }
    setRows(null);
    setError("");
    read().catch(reason => { if (current) setError(describe(reason)); });
    return () => { current = false; };
  }, [id, refresh, count]);

  const questions = new Map<string, Answer>();
  rows?.forEach(row => row.answers.forEach(answer => questions.set(column(answer), answer)));

  return <section className="responses">
    <header className="fold-row">
      <h2>Responses</h2>
      <button className="icon-btn" aria-label="Refresh responses" onClick={() => setRefresh(refresh + 1)}><RefreshCw /></button>
      {rows && rows.length > 0 && !error && <button className="secondary" onClick={() => download(id, rows, questions)}><Download />Export CSV</button>}
    </header>
    {error ? <p role="alert">{error}</p> : !rows ? <p role="status">Loading responses…</p> :
      !rows.length ? <p>No responses yet. Publish and share the form to start collecting them.</p> :
        <div className="results">
          <div>
            <h3>Submissions</h3>
            {rows.map((row, i) => <details key={row.id} open={i === 0}>
              <summary>#{row.id} <span>{row.createdAt} UTC</span></summary>
              <dl>{row.answers.map(a =>
                <div key={a.key}><dt>{a.label}</dt><dd>{a.value || "No answer"}</dd></div>)}</dl>
            </details>)}
          </div>
          <div>
            <h3>Question insights</h3>
            {Array.from(questions, ([key, question]) => <Breakdown key={key} question={question} rows={rows} />)}
          </div>
        </div>}
  </section>;
}
