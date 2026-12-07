import { apiSubscriber } from "@/lib/account";
import { insert, remove, update } from "@/lib/db";

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { name?: string; email?: string; contact?: string };
  const name = String(b.name ?? "").trim().slice(0, 120);
  if (!name) return Response.json({ error: "Serve il nome del fornitore." }, { status: 400 });
  const email = b.email?.trim() || null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "L'indirizzo email non sembra valido." }, { status: 400 });
  const [row] = await insert<{ id: string }>("dc_suppliers", { account_id: auth.account.id, name, email, contact: b.contact?.trim() || null });
  return Response.json({ ok: true, id: row?.id });
}

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { id?: string; email?: string; contact?: string };
  if (!b.id) return Response.json({ error: "Manca il fornitore." }, { status: 400 });
  const email = b.email?.trim() || null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "L'indirizzo email non sembra valido." }, { status: 400 });
  await update("dc_suppliers", { id: b.id, account_id: auth.account.id }, { email, contact: b.contact?.trim() || null });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Manca il fornitore." }, { status: 400 });
  await remove("dc_suppliers", { id, account_id: auth.account.id });
  return Response.json({ ok: true });
}
