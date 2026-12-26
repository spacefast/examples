import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Plus, X } from "lucide-react";
import { cents, day, money, nextNumber } from "./ledger";
import type {
  ClientRow as Client, Invoice as Bill, LedgerOutput as Ledger,
  SaveClientInput, SaveInvoiceInput, RecordPaymentInput,
} from "../sp/_generated/client/types";

export type Panel =
  | { kind: "client"; client?: Client }
  | { kind: "invoice"; bill?: Bill; clientId?: number }
  | { kind: "payment"; bill: Bill };
type Submit = {
  invoice: (input: SaveInvoiceInput) => void;
  client: (input: SaveClientInput) => void;
  payment: (input: RecordPaymentInput) => void;
};

function Address({ label, party }: { label: string; party?: Bill["sender"] }) {
  return (
    <fieldset className="split">
      <label>
        {label} name
        <input name="name" required maxLength={100} defaultValue={party?.name} />
      </label>
      <label>
        {label} email
        <input name="email" type="email" required maxLength={191} defaultValue={party?.email} />
      </label>
      <label className="wide">
        Billing address
        <textarea name="address" rows={2} maxLength={300} defaultValue={party?.address} />
      </label>
    </fieldset>
  );
}

function contact(data: FormData) {
  return {
    name: String(data.get("name")).trim(),
    email: String(data.get("email")).trim(),
    address: String(data.get("address")).trim(),
  };
}

function InvoiceForm({
  ledger,
  panel,
  save,
}: {
  ledger: Ledger;
  panel: Extract<Panel, { kind: "invoice" }>;
  save: Submit;
}) {
  const { bill } = panel;
  const [lines, setLines] = useState(() =>
    bill
      ? bill.items.map((item) => ({ ...item, rate: (item.rate / 100).toFixed(2) }))
      : [{ description: "", quantity: 1, rate: "" }],
  );
  const [issued, setIssued] = useState(bill?.issued ?? day());
  const total = lines.reduce((sum, item) => sum + item.quantity * cents(item.rate), 0);
  const business = bill?.sender ?? ledger.bills[0]?.sender;
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const submitter = e.nativeEvent instanceof SubmitEvent ? e.nativeEvent.submitter : null;
    save.invoice({
      id: bill?.id ?? 0,
      revision: bill?.revision ?? 0,
      number: String(data.get("number")),
      clientId: Number(data.get("client")),
      issued,
      due: String(data.get("due")),
      sender: contact(data),
      terms: String(data.get("terms")).trim(),
      items: lines.map((item) => ({ ...item, description: item.description.trim(), rate: cents(item.rate) })),
      draft: submitter?.getAttribute("value") !== "issue",
    });
  }
  return (
    <form onSubmit={submit}>
      <fieldset className="split">
        <label>
          Client
          <select required name="client" defaultValue={bill?.clientId ?? panel.clientId ?? ""}>
            <option disabled value="">
              Choose a client
            </option>
            {ledger.contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Invoice number
          <input
            required
            name="number"
            maxLength={32}
            pattern="[a-zA-Z0-9][a-zA-Z0-9\-]{0,31}"
            defaultValue={bill?.number ?? nextNumber(ledger.bills)}
          />
        </label>
        <label>
          Issue date
          <input
            required
            name="issued"
            type="date"
            value={issued}
            onChange={(e) => setIssued(e.target.value)}
          />
        </label>
        <label>
          Due date
          <input required name="due" type="date" min={issued} defaultValue={bill?.due ?? day(30)} />
        </label>
      </fieldset>
      <details open={!business}>
        <summary>{business ? "From " + business.name : "Your business"}</summary>
        <Address label="Business" party={business} />
      </details>
      <fieldset className="items">
        <legend>Line items</legend>
        {lines.map((line, i) => {
          const change = (patch: Partial<typeof line>) =>
            setLines(lines.map((item, index) => (index === i ? { ...item, ...patch } : item)));
          return (
            <div key={i} className="line">
              <label>
                Description
                <input
                  required
                  maxLength={140}
                  value={line.description}
                  onChange={(e) => change({ description: e.target.value })}
                />
              </label>
              <label>
                Qty
                <input
                  required
                  type="number"
                  min={1}
                  max={10000}
                  step={1}
                  value={line.quantity || ""}
                  onChange={(e) => change({ quantity: Number(e.target.value) })}
                />
              </label>
              <label>
                Rate ($)
                <input
                  inputMode="decimal"
                  required
                  pattern="[0-9]{1,6}([.][0-9]{1,2})?"
                  placeholder="0.00"
                  value={line.rate}
                  onChange={(e) => change({ rate: e.target.value })}
                />
              </label>
              <button
                type="button"
                className="icon"
                disabled={lines.length === 1}
                aria-label={"Remove line " + (i + 1)}
                onClick={() => setLines(lines.filter((_, n) => n !== i))}
              >
                <X />
              </button>
            </div>
          );
        })}
        <div className="row">
          <button
            type="button"
            className="text-button"
            disabled={lines.length >= 30}
            onClick={() => setLines([...lines, { description: "", quantity: 1, rate: "" }])}
          >
            <Plus /> Add item
          </button>
          <strong>Total {money(total)}</strong>
        </div>
      </fieldset>
      <label>
        Payment instructions
        <textarea rows={2} maxLength={600} name="terms" defaultValue={bill?.terms ?? ledger.bills[0]?.terms} />
      </label>
      <p className="hint">Issuing locks the invoice. Print or save a PDF to share it.</p>
      <footer>
        <button type="submit" value="draft">
          Save draft
        </button>
        <button type="submit" value="issue" className="primary">
          Issue invoice
        </button>
      </footer>
    </form>
  );
}

export function Editor({
  panel,
  close,
  save,
  busy,
  error,
  ledger,
}: {
  panel: Panel;
  close: () => void;
  save: Submit;
  busy: boolean;
  error: string;
  ledger: Ledger;
}) {
  const title =
    panel.kind === "payment"
      ? "Record payment"
      : panel.kind === "client"
        ? panel.client
          ? "Edit client"
          : "New client"
        : panel.bill
          ? "Edit draft"
          : "New invoice";
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="folio-overlay" />
        <Dialog.Popup className={"folio folio-editor " + panel.kind} aria-describedby={undefined}>
          <div className="row">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close disabled={busy} className="icon" aria-label="Close">
              <X />
            </Dialog.Close>
          </div>
          {error && <p role="alert">{error}</p>}
          <fieldset disabled={busy}>
            {panel.kind === "invoice" ? (
              <InvoiceForm ledger={ledger} panel={panel} save={save} />
            ) : panel.kind === "client" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  save.client({ id: panel.client?.id ?? 0, ...contact(new FormData(e.currentTarget)) });
                }}
              >
                <Address label="Client" party={panel.client} />
                <footer>
                  <button className="primary" type="submit">
                    Save client
                  </button>
                </footer>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  save.payment({
                    id: panel.bill.id,
                    revision: panel.bill.revision,
                    date: String(data.get("date")),
                    cents: cents(String(data.get("amount"))),
                    reference: String(data.get("reference")).trim(),
                  });
                }}
              >
                <p>
                  {panel.bill.number} · {panel.bill.customer.name}
                </p>
                <p className="balance">{money(panel.bill.total - panel.bill.paid)} due</p>
                <fieldset className="split">
                  <label>
                    Amount ($)
                    <input
                      name="amount"
                      required
                      inputMode="decimal"
                      pattern="[0-9]{1,7}([.][0-9]{1,2})?"
                      defaultValue={((panel.bill.total - panel.bill.paid) / 100).toFixed(2)}
                    />
                  </label>
                  <label>
                    Received on
                    <input
                      type="date"
                      name="date"
                      min={panel.bill.issued}
                      max={day()}
                      defaultValue={day()}
                      required
                    />
                  </label>
                </fieldset>
                <label>
                  Reference
                  <input name="reference" maxLength={120} placeholder="Bank transfer or check number" />
                </label>
                <p className="hint">Record money already received. No charge will be made.</p>
                <footer>
                  <button className="primary" type="submit">
                    Save payment
                  </button>
                </footer>
              </form>
            )}
          </fieldset>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
