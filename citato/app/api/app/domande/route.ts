import { apiSubscriber } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { get, insert, remove, select, update } from "@/lib/db";
import { suggestQuestions, type Profile, type Question } from "@/lib/monitor";

export const maxDuration = 60;

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const b = (await req.json().catch(() => ({}))) as { text?: string; suggest?: number };
  const cap = appConfig.plans.find((p) => p.id === account.plan)?.caps.questions ?? 15;
  const all = await select<Question>("ct_questions", { account_id: account.id });
  const room = cap - all.length;
  if (room <= 0) return Response.json({ error: `Il piano arriva a ${cap} domande. Disattiva o elimina quelle meno utili.` }, { status: 409 });

  if (b.suggest) {
    const profile = await get<Profile>("ct_profiles", { account_id: account.id });
    if (!profile) return Response.json({ error: "Prima completa il profilo." }, { status: 409 });
    const fresh = await suggestQuestions(profile, all.map((q) => q.text), Math.min(room, Math.max(1, b.suggest), 10));
    if (!fresh.length) return Response.json({ error: "Suggerimenti non disponibili ora. Scrivi tu la domanda." }, { status: 503 });
    await insert("ct_questions", fresh.map((text) => ({ account_id: account.id, text, active: true })));
    return Response.json({ ok: true, added: fresh.length });
  }
  const text = String(b.text ?? "").trim().slice(0, 300);
  if (text.length < 8) return Response.json({ error: "Scrivi la domanda come la farebbe un cliente." }, { status: 400 });
  await insert("ct_questions", { account_id: account.id, text, active: true });
  return Response.json({ ok: true, added: 1 });
}

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { id?: string; active?: boolean };
  if (!b.id) return Response.json({ error: "Manca la domanda." }, { status: 400 });
  await update("ct_questions", { id: b.id, account_id: auth.account.id }, { active: !!b.active });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Manca la domanda." }, { status: 400 });
  await remove("ct_questions", { id, account_id: auth.account.id });
  return Response.json({ ok: true });
}
