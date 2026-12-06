import { apiSubscriber } from "@/lib/account";
import { insert, remove, update } from "@/lib/db";

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { title?: string; detail?: string };
  const title = String(b.title ?? "").trim().slice(0, 200);
  if (!title) return Response.json({ error: "Scrivi l'azione." }, { status: 400 });
  await insert("ct_actions", { account_id: auth.account.id, title, detail: b.detail?.slice(0, 2000) || null, impact: "medio", done: false });
  return Response.json({ ok: true });
}

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { id?: string; done?: boolean };
  if (!b.id) return Response.json({ error: "Manca l'azione." }, { status: 400 });
  await update("ct_actions", { id: b.id, account_id: auth.account.id }, { done: !!b.done });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Manca l'azione." }, { status: 400 });
  await remove("ct_actions", { id, account_id: auth.account.id });
  return Response.json({ ok: true });
}
