import { apiSubscriber } from "@/lib/account";
import { select, update } from "@/lib/db";
import { ordersToCsv, ordersToEasyfatt, type Order } from "@/lib/orders";

/** Esporta in un solo file tutti gli ordini confermati e non ancora esportati. */
export async function GET(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const orders = await select<Order>("io_orders", { account_id: account.id, status: "confermato" }, { order: ["created_at", "asc"] });
  if (orders.length === 0) return new Response("Nessun ordine confermato da esportare", { status: 404 });
  const easy = new URL(req.url).searchParams.get("formato") === "easyfatt";
  const now = new Date().toISOString();
  for (const o of orders) await update("io_orders", { id: o.id, account_id: account.id }, { status: "esportato", exported_at: now });
  return new Response(easy ? ordersToEasyfatt(orders, account.company ?? "") : ordersToCsv(orders), {
    headers: {
      "Content-Type": easy ? "application/xml; charset=utf-8" : "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ordini-${now.slice(0, 10)}.${easy ? "xml" : "csv"}"`,
    },
  });
}
