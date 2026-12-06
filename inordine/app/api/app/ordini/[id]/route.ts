import { apiSubscriber } from "@/lib/account";
import { get, insert, select, update } from "@/lib/db";
import type { Alias, CatalogRow, Order, OrderLine } from "@/lib/orders";

type Body = {
  action: "save" | "confirm" | "discard" | "reopen";
  lines?: OrderLine[];
  customer_id?: string | null;
  customer_name?: string | null;
  new_customer_name?: string | null;
  reference?: string | null;
  delivery?: string | null;
  notes?: string | null;
};

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const { id } = await ctx.params;
  const order = await get<Order>("io_orders", { id, account_id: account.id });
  if (!order) return Response.json({ error: "Ordine non trovato." }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as Body;

  if (body.action === "discard") {
    await update("io_orders", { id, account_id: account.id }, { status: "scartato" });
    return Response.json({ ok: true });
  }
  if (body.action === "reopen") {
    await update("io_orders", { id, account_id: account.id }, { status: "da_verificare", confirmed_at: null });
    return Response.json({ ok: true });
  }

  const catalog = await select<CatalogRow>("io_catalog", { account_id: account.id }, { limit: 20000 });
  const byCode = new Map(catalog.map((c) => [c.code, c]));
  const lines = (body.lines ?? order.lines).slice(0, 300).map((l) => {
    const item = l.code ? byCode.get(l.code) : undefined;
    return {
      ...l,
      code: item ? item.code : null,
      description: item?.description ?? null,
      qty: typeof l.qty === "number" && Number.isFinite(l.qty) ? l.qty : null,
      unit: l.unit || item?.unit || null,
    };
  });

  let customerId = body.customer_id ?? order.customer_id;
  if (!customerId && body.new_customer_name && body.action === "confirm") {
    const [c] = await insert<{ id: string }>("io_customers", { account_id: account.id, name: body.new_customer_name.slice(0, 120) });
    customerId = c.id;
  }

  const patch: Record<string, unknown> = {
    lines,
    customer_id: customerId,
    customer_name: body.customer_name ?? order.customer_name,
    reference: body.reference ?? order.reference,
    delivery: body.delivery ?? order.delivery,
    notes: body.notes ?? order.notes,
  };

  if (body.action === "confirm") {
    const missing = lines.filter((l) => !l.code || !l.qty);
    if (missing.length) return Response.json({ error: `Mancano codice o quantità in ${missing.length} righe.` }, { status: 400 });
    const corrected = lines.filter((l) => l.raw && l.code !== (l.ai_code ?? null));
    patch.status = "confermato";
    patch.confirmed_at = new Date().toISOString();
    patch.corrections = corrected.length;
    // Memoria cliente: le correzioni diventano alias per i prossimi ordini.
    if (corrected.length) {
      const customerId = (patch.customer_id as string | null) ?? null;
      const existing = await select<Alias>("io_aliases", { account_id: account.id });
      const fresh = corrected.filter((l) => !existing.some((a) => a.phrase === l.raw && a.customer_id === customerId));
      await insert(
        "io_aliases",
        fresh.map((l) => ({ account_id: account.id, customer_id: customerId, phrase: l.raw.slice(0, 300), code: l.code })),
      );
    }
  }

  await update("io_orders", { id, account_id: account.id }, patch);
  return Response.json({ ok: true });
}
