import type { Account } from "./account";
import { customerLines, ordersOf, type Dispatch, type DocRow, type Line, type Purchase, type Supplier } from "./certificati";
import { select } from "./db";
import type { Customer, Order } from "./orders";

/** Tutto quello che serve alle pagine Clienti e Fornitori e documenti, letto una volta. */
export async function loadCert(accountId: string) {
  const [customers, orders, purchases, suppliers, docs, dispatches] = await Promise.all([
    select<Customer>("io_customers", { account_id: accountId }, { order: ["name", "asc"], limit: 5000 }),
    select<Order>("io_orders", { account_id: accountId }, { order: ["created_at", "desc"], limit: 10000 }),
    select<Purchase>("io_purchases", { account_id: accountId }, { limit: 50000 }),
    select<Supplier>("io_suppliers", { account_id: accountId }, { order: ["name", "asc"], limit: 5000 }),
    select<DocRow>("io_documents", { account_id: accountId }, { order: ["created_at", "desc"], limit: 20000 }),
    select<Dispatch>("io_dispatches", { account_id: accountId }, { order: ["created_at", "desc"], limit: 5000 }),
  ]);
  return { customers, orders, purchases, suppliers, docs, dispatches };
}

export type CertData = Awaited<ReturnType<typeof loadCert>>;

export const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

export function overridesOf(account: Account, customerId: string): Record<string, string> {
  const s = (account.settings ?? {}) as { cert_overrides?: Record<string, Record<string, string>> };
  return s.cert_overrides?.[customerId] ?? {};
}

export function sentTo(dispatches: Dispatch[], customerId: string) {
  const sent = dispatches.filter((d) => d.customer_id === customerId && d.status === "inviato");
  return {
    ids: new Set(sent.flatMap((d) => d.document_ids)),
    last: sent.reduce<string | null>((m, d) => (d.sent_at && (!m || d.sent_at > m) ? d.sent_at : m), null),
  };
}

export type CustomerSummary = {
  customer: Customer;
  orders: number;
  lines: Line[];
  ready: number;
  missing: number;
  expired: number;
  pendingDocs: number;
  pendingProducts: number;
  lastSent: string | null;
};

export function summarize(account: Account, data: CertData, customer: Customer, sinceIso?: string): CustomerSummary {
  const orders = ordersOf(customer, data.orders);
  const sent = sentTo(data.dispatches, customer.id);
  const lines = customerLines({
    orders,
    purchases: data.purchases,
    suppliers: data.suppliers,
    docs: data.docs,
    sentDocIds: sent.ids,
    sinceIso,
    overrides: overridesOf(account, customer.id),
  });
  const pending = lines.filter((l) => l.pending.length);
  return {
    customer,
    orders: orders.length,
    lines,
    ready: lines.filter((l) => l.status === "pronto").length,
    missing: lines.filter((l) => l.status === "manca").length,
    expired: lines.filter((l) => l.status === "scaduto").length,
    pendingDocs: new Set(pending.flatMap((l) => l.pending)).size,
    pendingProducts: pending.length,
    lastSent: sent.last,
  };
}
