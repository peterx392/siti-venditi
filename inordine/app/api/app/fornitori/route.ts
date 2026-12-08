import { apiSubscriber } from "@/lib/account";
import { insert, update } from "@/lib/db";

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { name?: string; email?: string };
  const name = String(b.name ?? "").trim().slice(0, 160);
  if (!name) return Response.json({ error: "Serve il nome del fornitore." }, { status: 400 });
  const [s] = await insert("io_suppliers", { account_id: auth.account.id, name, email: b.email?.trim().slice(0, 200) || null });
  return Response.json({ ok: true, supplier: s });
}

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { id?: string; name?: string; email?: string };
  if (!b.id) return Response.json({ error: "Manca il fornitore." }, { status: 400 });
  const patch: Record<string, string | null> = {};
  if (b.name !== undefined && b.name.trim()) patch.name = b.name.trim().slice(0, 160);
  if (b.email !== undefined) {
    const e = b.email.trim().slice(0, 200);
    if (e && !/\S+@\S+\.\S+/.test(e)) return Response.json({ error: "Email non valida." }, { status: 400 });
    patch.email = e || null;
  }
  await update("io_suppliers", { id: b.id, account_id: auth.account.id }, patch);
  return Response.json({ ok: true });
}
