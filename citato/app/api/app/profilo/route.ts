import { apiSubscriber } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { get, insert, select, update } from "@/lib/db";
import { starterQuestions, suggestQuestions, type Kind, type Profile, type Question } from "@/lib/monitor";

export const maxDuration = 60;

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const s = (k: string, max = 120) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");
  const business = s("business");
  if (!business) return Response.json({ error: "Serve il nome dell'attività." }, { status: 400 });
  const kind = (["locale", "brand", "b2b"].includes(s("kind")) ? s("kind") : "locale") as Kind;
  const competitors = s("competitors", 600).split(/[,\n]/).map((c) => c.trim()).filter(Boolean).slice(0, 10);
  const data = { business, kind, city: s("city", 60) || null, sector: s("sector", 80) || null, website: s("website", 200) || null, description: s("description", 600) || null, competitors };

  const existing = await get<Profile>("ct_profiles", { account_id: account.id });
  if (existing) await update("ct_profiles", { account_id: account.id }, data);
  else await insert("ct_profiles", { account_id: account.id, ...data, next_run_at: new Date(Date.now() + 30 * 864e5).toISOString() });

  // Al primo salvataggio prepara le domande di partenza.
  const questions = await select<Question>("ct_questions", { account_id: account.id });
  if (questions.length === 0) {
    const cap = appConfig.plans.find((p) => p.id === account.plan)?.caps.questions ?? 15;
    // Con l'AI attiva le domande sono scritte come le farebbe un cliente vero; altrimenti usiamo dei modelli.
    const written = await suggestQuestions({ id: "", account_id: account.id, next_run_at: null, ...data }, [], 5);
    const direct = data.kind === "b2b" ? `Cosa sai dell'azienda ${business}? È un fornitore affidabile?` : `Cosa sai di ${business}${data.city ? ` (${data.city})` : ""}? È consigliato?`;
    const list = written.length >= 3 ? [...written, direct] : starterQuestions(data);
    await insert("ct_questions", list.slice(0, cap).map((text) => ({ account_id: account.id, text, active: true })));
  }
  return Response.json({ ok: true, first: !existing });
}
