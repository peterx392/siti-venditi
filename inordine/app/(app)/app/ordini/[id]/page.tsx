import { notFound } from "next/navigation";
import { PageHead } from "@/components/app/AppShell";
import { OrderReview } from "@/components/app/OrderReview";
import { requireSubscriber } from "@/lib/account";
import { get, select } from "@/lib/db";
import { STATUS_BADGE, STATUS_LABEL, type CatalogRow, type Customer, type Order } from "@/lib/orders";

export const metadata = { title: "Ordine" };

export default async function OrdineDettaglio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { account } = await requireSubscriber(`/app/ordini/${id}`);
  const order = await get<Order>("io_orders", { id, account_id: account.id });
  if (!order) notFound();
  const [catalog, customers, queue] = await Promise.all([
    select<CatalogRow>("io_catalog", { account_id: account.id }, { order: ["code", "asc"], limit: 20000 }),
    select<Customer>("io_customers", { account_id: account.id }, { order: ["name", "asc"] }),
    select<Order>("io_orders", { account_id: account.id, status: "da_verificare" }, { order: ["created_at", "asc"], limit: 50 }),
  ]);
  // Il prossimo ordine da controllare: si passa da uno all'altro senza tornare all'elenco.
  const next = queue.find((o) => o.id !== order.id) ?? null;
  return (
    <>
      <PageHead
        title={order.customer_name ?? "Ordine senza cliente"}
        intro={`Arrivato il ${new Date(order.created_at).toLocaleString("it-IT", { dateStyle: "long", timeStyle: "short" })} · fonte: ${order.source ?? "—"}`}
        actions={<span className={`badge ${STATUS_BADGE[order.status]}`}>{STATUS_LABEL[order.status]}</span>}
      />
      <OrderReview
        order={order}
        catalog={catalog.map((c) => ({ code: c.code, description: c.description, unit: c.unit }))}
        customers={customers.map((c) => ({ id: c.id, name: c.name }))}
        nextId={next?.id ?? null}
        waiting={queue.filter((o) => o.id !== order.id).length}
      />
    </>
  );
}
