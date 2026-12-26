import { client } from "./client";
import type { Invoice, LedgerOutput } from "../sp/_generated/client/types";

export async function loadLedger() {
  const ledger: LedgerOutput = { bills: [], contacts: [] };
  // Each descending list resumes below its own last row. New inserts wait for the next refresh.
  for (;;) {
    const { bills, contacts } = await client.actions.ledger({
      beforeBill: ledger.bills.at(-1)?.id ?? 0,
      beforeClient: ledger.contacts.at(-1)?.id ?? 0,
    });
    ledger.bills.push(...bills);
    ledger.contacts.push(...contacts);
    if (bills.length < 100 && contacts.length < 100) return ledger;
  }
}

export function day(offset = 0) {
  return new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
}

const amountFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
export const money = (cents: number) => amountFormat.format(cents / 100);
export const date = (value: string) => dateFormat.format(new Date(value + "T00:00:00Z"));

export function cents(value: string) {
  const parts = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!parts) return 0;
  return Number(parts[1]) * 100 + Number((parts[2] ?? "").padEnd(2, "0"));
}

export function status(bill: Invoice) {
  if (bill.draft) return "Draft";
  if (bill.total === bill.paid) return "Paid";
  if (bill.due < day()) return "Overdue";
  return bill.paid ? "Partial" : "Open";
}

export function nextNumber(bills: Invoice[]) {
  let highest = 1000;
  for (const bill of bills) {
    const match = /^INV-(\d{1,12})$/.exec(bill.number);
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return "INV-" + (highest + 1);
}
