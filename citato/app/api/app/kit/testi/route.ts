import { anthropic, FAST_MODEL, parseJson, textOf } from "@/lib/ai";
import { apiSubscriber, recordUsage, updateAccount, usage } from "@/lib/account";
import { get, select } from "@/lib/db";
import { kitOf, napWithDefaults, profileTextsFallback, PROFILE_FIELDS, replyFallback, siteUrl } from "@/lib/kit";
import { KIND_LABEL, type Profile, type Question, type Run } from "@/lib/monitor";

export const maxDuration = 60;

const MAX_PER_MONTH = 120;

const RULES =
  "Scrivi in italiano naturale, concreto, senza superlativi vuoti («il migliore», «eccellenza», «leader»), senza promesse non verificabili e senza inventare fatti: se un dato non c'è, scrivi [da completare: ...]. Rispondi SOLO con JSON valido.";

type Body = { type?: string; review?: { text?: string; stars?: number; author?: string } };

/** Testi pronti del Kit visibilità: profili social e scheda Google, risposte alle recensioni, FAQ del sito, idee video. */
export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const b = (await req.json().catch(() => ({}))) as Body;
  const type = String(b.type ?? "");
  if (!["profili", "risposta", "faq", "video"].includes(type)) return Response.json({ error: "Tipo di testo non valido." }, { status: 400 });
  const profile = await get<Profile>("ct_profiles", { account_id: account.id });
  if (!profile) return Response.json({ error: "Completa prima il profilo dell'attività." }, { status: 400 });
  if ((await usage(account.id, "testi")) >= MAX_PER_MONTH) return Response.json({ error: "Hai raggiunto i testi generati di questo mese." }, { status: 429 });

  const kit = kitOf(account.settings);
  const nap = napWithDefaults(kit.nap, profile);
  const who = `Attività: ${nap.name} · ${KIND_LABEL[profile.kind]} · settore: ${profile.sector ?? ""} · città: ${nap.city || profile.city || "n.d."} · sito: ${siteUrl(profile) || "n.d."}
Descrizione del titolare: ${profile.description ?? "n.d."}
Indirizzo: ${[nap.street, nap.cap, nap.city].filter(Boolean).join(" ") || "n.d."} · telefono: ${nap.phone || "n.d."} · orari: ${nap.hours || "n.d."}`;
  const ai = anthropic();

  async function ask<T>(system: string, content: string, max = 1500): Promise<T | null> {
    if (!ai) return null;
    try {
      const msg = await ai.messages.create({ model: FAST_MODEL, max_tokens: max, system, messages: [{ role: "user", content }] }, { timeout: 45_000 });
      return parseJson<T>(textOf(msg));
    } catch (e) {
      console.error("[kit] testo non riuscito", e);
      return null;
    }
  }

  // Domande monitorate, prima quelle in cui l'attività non compare nell'ultimo controllo.
  async function questions(): Promise<string[]> {
    const [qs, runs] = await Promise.all([
      select<Question>("ct_questions", { account_id: account.id, active: true }),
      select<Run>("ct_runs", { account_id: account.id, status: "fatto" }, { order: ["created_at", "desc"], limit: 1 }),
    ]);
    const missed = new Set((runs[0]?.results ?? []).filter((r) => !r.mentioned && !r.direct).map((r) => r.question));
    const direct = (q: string) => q.toLowerCase().includes(profile!.business.toLowerCase());
    return qs
      .map((q) => q.text)
      .filter((q) => !direct(q))
      .sort((a, c) => Number(missed.has(c)) - Number(missed.has(a)))
      .slice(0, 6);
  }

  let data: unknown;
  let fallback = false;

  if (type === "profili") {
    const fields = PROFILE_FIELDS.filter((f) => !f.kinds || f.kinds.includes(profile.kind));
    const r = await ask<Record<string, string>>(
      `Sei un social media manager e consulente di SEO locale per piccole imprese italiane. ${RULES}`,
      `${who}

Scrivi questi testi, ognuno entro il limite di caratteri indicato:
${fields.map((f) => `- "${f.id}" (${f.label}, max ${f.max} caratteri)`).join("\n")}

Regole: la descrizione Google dice cosa fai, per chi, dove e cosa ti distingue, senza link né offerte; il nome Instagram contiene nome + attività + città; la bio Instagram contiene parole chiave e città e finisce con un invito all'azione (massimo 2 emoji); la bio TikTok è brevissima; usa le parole che un cliente userebbe per cercare. Formato: {"google":"...", ...}`,
    );
    const base = profileTextsFallback(profile, nap);
    fallback = !r;
    data = Object.fromEntries(fields.map((f) => [f.id, String(r?.[f.id] ?? base[f.id] ?? "").trim().slice(0, f.max)]));
    kit.texts = { ...kit.texts, profili: { at: new Date().toISOString(), data: data as Record<string, string> } };
  }

  if (type === "risposta") {
    const text = String(b.review?.text ?? "").trim().slice(0, 3000);
    const stars = Math.min(5, Math.max(1, Math.round(Number(b.review?.stars) || 5)));
    const author = String(b.review?.author ?? "").trim().slice(0, 80);
    if (!text && stars < 4) return Response.json({ error: "Incolla il testo della recensione." }, { status: 400 });
    const r = await ask<{ risposta: string }>(
      `Scrivi la risposta del titolare a una recensione online, per un'attività italiana. ${RULES}`,
      `${who}

Recensione (${stars} stelle) di ${author || "un cliente"}:
"""${text || "(solo stelle, senza testo)"}"""

Regole: massimo 70 parole; saluta con il solo nome di battesimo; ringrazia; riprendi un dettaglio concreto della recensione; se è negativa riconosci il problema senza discutere i fatti in pubblico, non dare colpe, e invita a un contatto diretto${nap.email || nap.phone ? ` (${nap.email || nap.phone})` : ""}; mai dati personali del cliente; mai sconti o regali in cambio della modifica della recensione; se viene naturale cita il servizio e la città; chiudi con il nome dell'attività. Formato: {"risposta":"..."}`,
      600,
    );
    fallback = !r?.risposta;
    data = { risposta: (r?.risposta || replyFallback(stars, author, nap, profile)).trim() };
  }

  if (type === "faq") {
    const qs = await questions();
    if (!qs.length) return Response.json({ error: "Aggiungi prima qualche domanda da monitorare." }, { status: 400 });
    const r = await ask<{ faq: { domanda: string; risposta: string }[] }>(
      `Sei un consulente SEO e GEO: scrivi risposte per la pagina di domande frequenti del sito di un'attività italiana, fatte per essere citate dagli assistenti AI. ${RULES}`,
      `${who}

Domande dei clienti:
${qs.map((q, i) => `${i + 1}. ${q}`).join("\n")}

Per ogni domanda scrivi la domanda come la porrebbe un cliente sul sito (in prima persona plurale o neutra) e una risposta di 40-80 parole: la PRIMA frase risponde direttamente e nomina l'attività e la città; poi 2-3 dettagli concreti (servizi, prezzi indicativi, orari, cosa ti distingue) presi solo dai dati sopra, altrimenti [da completare: ...]. Formato: {"faq":[{"domanda":"...","risposta":"..."}]}`,
      2500,
    );
    fallback = !r?.faq?.length;
    const city = nap.city || profile.city || "";
    data = (r?.faq?.length ? r.faq : qs.map((q) => ({
      domanda: q,
      risposta: `${nap.name} è ${profile.sector ? `un'attività di ${profile.sector}` : "un'attività"}${city ? ` a ${city}` : ""}. [da completare: rispondi alla domanda in una frase, poi aggiungi 2-3 dettagli concreti come servizi, prezzi indicativi e orari.]`,
    }))).slice(0, 6);
    kit.texts = { ...kit.texts, faq: { at: new Date().toISOString(), data: data as { domanda: string; risposta: string }[] } };
  }

  if (type === "video") {
    const qs = await questions();
    if (!qs.length) return Response.json({ error: "Aggiungi prima qualche domanda da monitorare." }, { status: 400 });
    const r = await ask<{ video: { titolo: string; gancio: string; cosa_mostrare: string; didascalia: string }[] }>(
      `Sei un creator e consulente di social search (Instagram Reels, TikTok, YouTube Shorts) per piccole imprese italiane. ${RULES}`,
      `${who}

Domande che i clienti fanno agli assistenti AI e ai motori di ricerca:
${qs.map((q, i) => `${i + 1}. ${q}`).join("\n")}

Proponi 5 video brevi (20-40 secondi) girabili col telefono da chi lavora nell'attività. Per ciascuno: "titolo" (la domanda o la ricerca a cui risponde), "gancio" (la frase da dire nei primi 3 secondi, che contiene la parola chiave e la città se locale), "cosa_mostrare" (2-3 inquadrature concrete), "didascalia" (2 frasi con le parole chiave e 3-5 hashtag pertinenti). Formato: {"video":[...]}`,
      2500,
    );
    fallback = !r?.video?.length;
    const city = nap.city || profile.city || "";
    const tag = (s: string) => `#${s.toLowerCase().replace(/[^a-z0-9àèéìòù]/g, "")}`;
    const what = String(profile.sector || "quello che facciamo");
    const where = city ? ` a ${city}` : "";
    const tags = [profile.sector, city, profile.sector && city ? `${profile.sector}${city}` : ""].filter(Boolean).map((x) => tag(String(x))).join(" ");
    // Senza AI: cinque formati diversi che funzionano nella ricerca dei social, con la parola chiave detta e scritta subito.
    const formats = [
      { gancio: `${what.charAt(0).toUpperCase()}${what.slice(1)}${where}: la domanda che ci fate più spesso.`, cosa: "2 secondi dell'ingresso o della vetrina, poi tu che rispondi in camera, poi il dettaglio di quello che fai. Scrivi la domanda a schermo." },
      { gancio: `Tre cose da sapere prima di scegliere ${what}${where}.`, cosa: "Tre inquadrature, una per punto, con il numero e due parole scritte a schermo. Chiudi sul nome dell'attività." },
      { gancio: `Come lavoriamo davvero da ${nap.name}${where}.`, cosa: "Il lavoro dall'inizio alla fine in 4-5 clip da 3 secondi, con la tua voce sopra che spiega cosa succede." },
      { gancio: `Quanto si spende da ${nap.name}? Te lo diciamo chiaro.`, cosa: "Il listino, il menu o un preventivo tipo inquadrato da vicino, poi tu che spieghi da cosa dipende il prezzo." },
      { gancio: `Cosa dicono di noi i clienti di ${nap.name}.`, cosa: "Una recensione vera letta ad alta voce (senza il cognome), poi quello di cui parla: il piatto, il lavoro, il risultato." },
    ];
    data = (r?.video?.length ? r.video : qs.slice(0, 5).map((q, i) => ({
      titolo: q,
      gancio: formats[i % formats.length].gancio,
      cosa_mostrare: formats[i % formats.length].cosa,
      didascalia: `[da completare: la risposta in una frase.] ${nap.name}${where}. ${tags}`,
    }))).slice(0, 5);
    kit.texts = { ...kit.texts, video: { at: new Date().toISOString(), data: data as { titolo: string; gancio: string; cosa_mostrare: string; didascalia: string }[] } };
  }

  if (!fallback) await recordUsage(account.id, "testi");
  if (type !== "risposta") await updateAccount(account.id, { settings: { ...(account.settings ?? {}), kit } });
  return Response.json({ ok: true, data, fallback });
}
