import { apiSubscriber } from "@/lib/account";
import { get, update } from "@/lib/db";
import { ordersToCsv, ordersToEasyfatt, type Order } from "@/lib/orders";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const { id } = await ctx.params;
  const order = await get<Order>("io_orders", { id, account_id: account.id });
  if (!order || (order.status !== "confermato" && order.status !== "esportato")) {
    return new Response("Ordine non confermato", { status: 409 });
  }
  const easy = new URL(req.url).searchParams.get("formato") === "easyfatt";
  const name = `ordine-${(order.customer_name ?? "cliente").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-${order.created_at.slice(0, 10)}`;
  await update("io_orders", { id, account_id: account.id }, { status: "esportato", exported_at: new Date().toISOString() });
  return new Response(easy ? ordersToEasyfatt([order], account.company ?? "") : ordersToCsv([order]), {
    headers: {
      "Content-Type": easy ? "application/xml; charset=utf-8" : "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}.${easy ? "xml" : "csv"}"`,
    },
  });
}
