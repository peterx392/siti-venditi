import { isActive, type Account } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { dbReady, get, select } from "@/lib/db";
import type { Profile, Run } from "@/lib/monitor";
import { advance, createRun } from "@/lib/runs";

export const maxDuration = 300;

/**
 * Controllo automatico mensile (Vercel Cron, una volta al giorno).
 * Avvia i controlli scaduti e porta avanti quelli in corso finché c'è tempo; il giorno dopo riprende.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Non autorizzato", { status: 401 });
  if (!dbReady()) return Response.json({ skipped: "database non configurato" });
  const started = Date.now();
  const budget = 270_000;
  const accounts = (await select<Account>("accounts", { product: appConfig.product })).filter(isActive);
  let created = 0;
  let advanced = 0;

  for (const a of accounts) {
    const profile = await get<Profile>("ct_profiles", { account_id: a.id });
    if (!profile?.next_run_at || new Date(profile.next_run_at) > new Date()) continue;
    const running = await select<Run>("ct_runs", { account_id: a.id, status: "in_corso" });
    if (running.length) continue;
    const res = await createRun(a, "mensile");
    if ("run" in res) created++;
  }

  const open = (await select<Run & { account_id: string }>("ct_runs", { status: "in_corso" }, { order: ["created_at", "asc"], limit: 50 })).filter((r) =>
    accounts.some((a) => a.id === r.account_id),
  );
  for (const r of open) {
    while (Date.now() - started < budget - 60_000) {
      const run = await advance(r.account_id, r.id, 55_000);
      advanced++;
      if (!run || run.status !== "in_corso") break;
    }
  }
  return Response.json({ created, advanced });
}
