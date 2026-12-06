import { PageHead } from "@/components/app/AppShell";
import { CustomerManager } from "@/components/app/CustomerManager";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { Alias, Customer, Order } from "@/lib/orders";

export const metadata = { title: "Clienti e memoria" };

export default async function Clienti() {
  const { account } = await requireSubscriber("/app/clienti");
  const [customers, aliases, orders] = await Promise.all([
    select<Customer>("io_customers", { account_id: account.id }, { order: ["name", "asc"] }),
    select<Alias>("io_aliases", { account_id: account.id }, { order: ["created_at", "desc"] }),
    select<Order>("io_orders", { account_id: account.id }, { limit: 5000 }),
  ]);
  const rows = customers.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    orders: orders.filter((o) => o.customer_id === c.id && o.status !== "scartato").length,
    aliases: aliases.filter((a) => a.customer_id === c.id).map((a) => ({ id: a.id, phrase: a.phrase, code: a.code })),
  }));
  const general = aliases.filter((a) => !a.customer_id).map((a) => ({ id: a.id, phrase: a.phrase, code: a.code }));
  return (
    <>
      <PageHead
        title="Clienti e memoria"
        intro="Ogni volta che correggi un abbinamento, Inordine lo ricorda per quel cliente. Qui vedi e togli le correzioni salvate."
      />
      <CustomerManager customers={rows} general={general} />
    </>
  );
}
