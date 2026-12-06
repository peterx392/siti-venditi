import { apiSubscriber, checkLimit, recordUsage } from "@/lib/account";
import { select } from "@/lib/db";
import type { Run } from "@/lib/monitor";
import { createRun } from "@/lib/runs";

export async function POST() {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const running = await select<Run>("ct_runs", { account_id: account.id, status: "in_corso" });
  if (running.length) return Response.json({ id: running[0].id });
  const limit = await checkLimit(account, "runs");
  if (!limit.ok) return Response.json({ error: `Hai usato i ${limit.limit} controlli manuali del mese. Il controllo automatico mensile resta attivo.` }, { status: 429 });
  const res = await createRun(account, "manuale");
  if ("error" in res) return Response.json({ error: res.error }, { status: 409 });
  await recordUsage(account.id, "runs");
  return Response.json({ id: res.run.id });
}
