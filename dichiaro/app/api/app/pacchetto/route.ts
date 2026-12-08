import { randomBytes } from "node:crypto";
import { apiSubscriber } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { select, update } from "@/lib/db";
import type { Article } from "@/lib/fascicolo";
import { absoluteUrl } from "@/lib/url";

/**
 * Un link per un cliente con lo stato di più articoli: attiva la condivisione in sola lettura su ciascuno
 * e mette i loro codici di condivisione in un solo indirizzo. Si revoca articolo per articolo dal fascicolo.
 */
export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const plan = appConfig.plans.find((p) => p.id === account.plan);
  if (!plan?.caps.share) return Response.json({ error: "Il link per i clienti è incluso nel piano Distributore Pro." }, { status: 402 });
  const b = (await req.json().catch(() => ({}))) as { ids?: string[] };
  const ids = [...new Set((b.ids ?? []).map(String))].slice(0, 60);
  if (!ids.length) return Response.json({ error: "Scegli almeno un articolo." }, { status: 400 });
  const arts = await select<Article>("dc_articles", { account_id: account.id }, { inList: ["id", ids] });
  if (!arts.length) return Response.json({ error: "Articoli non trovati." }, { status: 404 });
  const tokens: string[] = [];
  for (const a of arts) {
    const token = a.share_token ?? randomBytes(12).toString("base64url");
    if (!a.share_enabled || !a.share_token) await update("dc_articles", { id: a.id, account_id: account.id }, { share_enabled: true, share_token: token });
    tokens.push(token);
  }
  return Response.json({ ok: true, link: absoluteUrl(`/f/pacchetto?t=${tokens.join(".")}`), count: tokens.length });
}
