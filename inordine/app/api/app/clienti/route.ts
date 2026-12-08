import { apiSubscriber, updateAccount } from "@/lib/account";
import { insert, remove, update } from "@/lib/db";

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { name?: string; email?: string; code?: string; notes?: string };
  const name = String(b.name ?? "").trim().slice(0, 120);
  if (!name) return Response.json({ error: "Serve il nome del cliente." }, { status: 400 });
  await insert("io_customers", {
    account_id: auth.account.id,
    name,
    email: b.email?.trim().slice(0, 200) || null,
    code: b.code?.trim().slice(0, 40) || null,
    notes: b.notes?.trim().slice(0, 500) || null,
  });
  return Response.json({ ok: true });
}

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as {
    id?: string;
    email?: string;
    code?: string;
    notes?: string;
    /** Fornitore scelto a mano per un prodotto di questo cliente (quando lo stesso codice arriva da più fornitori). */
    override?: { key?: string; supplier_id?: string | null };
  };
  if (!b.id) return Response.json({ error: "Manca il cliente." }, { status: 400 });
  const { account } = auth;
  if (b.override?.key) {
    const settings = (account.settings ?? {}) as { cert_overrides?: Record<string, Record<string, string>> };
    const all = { ...(settings.cert_overrides ?? {}) };
    const mine = { ...(all[b.id] ?? {}) };
    if (b.override.supplier_id) mine[b.override.key.slice(0, 60)] = b.override.supplier_id;
    else delete mine[b.override.key];
    all[b.id] = mine;
    await updateAccount(account.id, { settings: { ...settings, cert_overrides: all } });
    return Response.json({ ok: true });
  }
  const patch: Record<string, string | null> = {};
  if (b.email !== undefined) {
    const e = b.email.trim().slice(0, 200);
    if (e && !/\S+@\S+\.\S+/.test(e)) return Response.json({ error: "Email non valida." }, { status: 400 });
    patch.email = e || null;
  }
  if (b.code !== undefined) patch.code = b.code.trim().slice(0, 40) || null;
  if (b.notes !== undefined) patch.notes = b.notes.trim().slice(0, 500) || null;
  await update("io_customers", { id: b.id, account_id: account.id }, patch);
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const url = new URL(req.url);
  const alias = url.searchParams.get("alias");
  const customer = url.searchParams.get("cliente");
  if (alias) await remove("io_aliases", { id: alias, account_id: auth.account.id });
  else if (customer) await remove("io_customers", { id: customer, account_id: auth.account.id });
  else return Response.json({ error: "Niente da eliminare." }, { status: 400 });
  return Response.json({ ok: true });
}
