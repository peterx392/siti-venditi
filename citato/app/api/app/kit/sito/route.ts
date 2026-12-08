import { apiSubscriber, recordUsage, updateAccount, usage } from "@/lib/account";
import { safeUrl, technicalAudit } from "@/lib/audit";
import { get } from "@/lib/db";
import { kitOf } from "@/lib/kit";
import type { Profile } from "@/lib/monitor";

export const maxDuration = 30;

/** Limite di cortesia: il controllo non costa AI, ma interroga un sito esterno. */
const MAX_PER_MONTH = 40;

/** Controllo tecnico del sito su richiesta, per verificare subito una modifica senza aspettare il controllo mensile. */
export async function POST() {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const profile = await get<Profile>("ct_profiles", { account_id: account.id });
  if (!profile?.website) return Response.json({ error: "Aggiungi il sito nel profilo dell'attività." }, { status: 400 });
  if ((await usage(account.id, "sito")) >= MAX_PER_MONTH) {
    return Response.json({ error: `Hai fatto ${MAX_PER_MONTH} controlli del sito questo mese. Il prossimo controllo mensile lo rifà da solo.` }, { status: 429 });
  }
  let url: URL;
  try {
    url = await safeUrl(profile.website);
  } catch (e) {
    const m = e instanceof Error ? e.message : "";
    // Errori di rete (dominio inesistente, DNS) in parole semplici; i messaggi di safeUrl sono già scritti per l'utente.
    const friendly = /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|getaddrinfo/i.test(m) ? `Il dominio ${profile.website} non risponde: controlla l'indirizzo nel profilo dell'attività.` : m || "Indirizzo non valido.";
    return Response.json({ error: friendly }, { status: 400 });
  }
  const r = await technicalAudit(url, profile.kind);
  await recordUsage(account.id, "sito");
  const kit = kitOf(account.settings);
  kit.site = { at: new Date().toISOString(), url: url.toString(), score: r.score, checks: r.checks.map(({ weight: _w, ...c }) => c) };
  await updateAccount(account.id, { settings: { ...(account.settings ?? {}), kit } });
  return Response.json({ ok: true, site: kit.site });
}
