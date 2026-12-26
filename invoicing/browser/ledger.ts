import { client } from "./client";
import type { Invoice } from "../sp/_generated/client/types";

export async function loadLedger() {
  // Keep the first page’s activity boundary for the entire read.
  const ledger = await client.actions.ledger({ beforeBill: 0, beforeClient: 0 });
  let page = ledger;
  while (page.bills.length === 100 || page.contacts.length === 100) {
    page = await client.actions.ledger({
      beforeBill: ledger.bills.at(-1)?.id ?? 0,
      beforeClient: ledger.contacts.at(-1)?.id ?? 0,
    });
    ledger.bills.push(...page.bills);
    ledger.contacts.push(...page.contacts);
  }
  return ledger;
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
