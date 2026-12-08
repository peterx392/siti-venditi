import { anthropic, FAST_MODEL, parseJson, textOf } from "./ai";
import { listPosition, normalize, safeUrl, technicalAudit, type TechCheck } from "./audit";
import { localMode } from "./db";

/* ---------- Tipi ---------- */

export type Kind = "locale" | "brand" | "b2b";

export type Profile = {
  id: string;
  account_id: string;
  business: string;
  kind: Kind;
  city: string | null;
  sector: string | null;
  website: string | null;
  description: string | null;
  competitors: string[];
  next_run_at: string | null;
};

export type Question = { id: string; text: string; active: boolean; created_at: string };

export type Source = { url: string; title: string };

export type Result = {
  question: string;
  engine: string;
  text: string;
  sources: Source[];
  error?: string;
  mentioned: boolean;
  position: number | null;
  siteCited: boolean;
  direct: boolean;
  tone?: "positivo" | "neutro" | "negativo" | "assente";
  competitors?: string[];
};

export type Run = {
  id: string;
  created_at: string;
  trigger: "manuale" | "mensile";
  status: "in_corso" | "fatto" | "errore";
  questions: string[];
  engines: string[];
  results: Result[];
  sources: { domain: string; count: number }[];
  competitors: { name: string; count: number }[];
  breakdown: { label: string; weight: number; value: number }[];
  tech: { score: number; checks: TechCheck[] } | null;
  score: number | null;
  summary: string | null;
};

export type Action = { id: string; created_at: string; run_id: string | null; title: string; detail: string | null; impact: string | null; done: boolean };

export const KIND_LABEL: Record<Kind, string> = { locale: "Attività locale", brand: "Brand / e-commerce", b2b: "Azienda B2B" };

/* ---------- Assistenti AI ---------- */

type Answer = { text: string; sources: Source[] };

const SYSTEM =
  "Sei un assistente AI che risponde a un utente italiano. Rispondi in italiano, in modo naturale e conciso (massimo 180 parole). Quando l'utente chiede consigli, fai nomi concreti in un elenco numerato, con una riga di motivo per ciascuno.";

async function askClaude(question: string): Promise<Answer> {
  const ai = anthropic()!;
  const msg = await ai.messages.create(
    {
      model: process.env.ANTHROPIC_MODEL_MONITOR || FAST_MODEL,
      max_tokens: 900,
      system: SYSTEM,
      messages: [{ role: "user", content: question }],
      tools: [{ name: "web_search", type: "web_search_20250305", max_uses: 2, user_location: { type: "approximate", country: "IT" } }],
    },
    { timeout: 40_000 },
  );
  const sources = new Map<string, string>();
  const parts: string[] = [];
  for (const block of msg.content as unknown as Record<string, unknown>[]) {
    if (block.type === "text") {
      parts.push(String(block.text || ""));
      for (const c of (block.citations as Record<string, unknown>[] | undefined) || []) {
        if (typeof c.url === "string") sources.set(c.url, String(c.title || c.url));
      }
    }
    if (block.type === "web_search_tool_result" && Array.isArray(block.content) && sources.size < 10) {
      for (const r of block.content as Record<string, unknown>[]) {
        if (typeof r.url === "string" && !sources.has(r.url)) sources.set(r.url, String(r.title || r.url));
      }
    }
  }
  return { text: parts.join("").trim(), sources: [...sources].slice(0, 10).map(([url, title]) => ({ url, title })) };
}

async function askOpenAI(question: string): Promise<Answer> {
  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-5-mini", instructions: SYSTEM, input: question, tools: [{ type: "web_search" }] }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}`);
  const data = (await res.json()) as { output?: { type: string; content?: { type: string; text?: string; annotations?: { type: string; url?: string; title?: string }[] }[] }[] };
  const sources = new Map<string, string>();
  const parts: string[] = [];
  for (const o of data.output ?? []) {
    for (const c of o.content ?? []) {
      if (c.type === "output_text" && c.text) parts.push(c.text);
      for (const a of c.annotations ?? []) if (a.url) sources.set(a.url, a.title || a.url);
    }
  }
  return { text: parts.join("\n").trim(), sources: [...sources].slice(0, 10).map(([url, title]) => ({ url, title })) };
}

async function askPerplexity(question: string): Promise<Answer> {
  const res = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.PERPLEXITY_MODEL || "sonar",
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: question },
      ],
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Perplexity ${res.status}`);
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
    citations?: string[];
    search_results?: { url: string; title?: string }[];
  };
  const list = data.search_results?.length ? data.search_results : (data.citations ?? []).map((url) => ({ url, title: url }));
  return { text: data.choices?.[0]?.message?.content?.trim() ?? "", sources: list.slice(0, 10).map((s) => ({ url: s.url, title: s.title || s.url })) };
}

async function askGemini(question: string): Promise<Answer> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": String(process.env.GEMINI_API_KEY), "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: question }] }],
      tools: [{ google_search: {} }],
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] }; groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] } }[];
  };
  const c = data.candidates?.[0];
  const text = (c?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  // Gemini restituisce link di reindirizzamento: il titolo è il dominio della fonte.
  const sources = (c?.groundingMetadata?.groundingChunks ?? [])
    .map((g) => g.web)
    .filter((w): w is { uri: string; title: string } => !!w?.uri)
    .slice(0, 10)
    .map((w) => ({ url: w.title && w.title.includes(".") ? `https://${w.title}` : w.uri, title: w.title || w.uri }));
  return { text, sources };
}

export const ENGINES: { id: string; label: string; enabled: () => boolean; ask: (q: string) => Promise<Answer> }[] = [
  { id: "claude", label: "Claude", enabled: () => !!process.env.ANTHROPIC_API_KEY, ask: askClaude },
  { id: "chatgpt", label: "ChatGPT", enabled: () => !!process.env.OPENAI_API_KEY, ask: askOpenAI },
  { id: "perplexity", label: "Perplexity", enabled: () => !!process.env.PERPLEXITY_API_KEY, ask: askPerplexity },
  { id: "gemini", label: "Gemini", enabled: () => !!process.env.GEMINI_API_KEY, ask: askGemini },
  // Solo sviluppo locale senza chiavi: risposte finte per provare l'interfaccia.
  {
    id: "prova",
    label: "Prova locale",
    enabled: () => localMode() && !process.env.ANTHROPIC_API_KEY,
    ask: async (q) => ({
      text: `Ecco alcune opzioni:\n1. Trattoria Esempio: cucina tipica.\n2. ${q.length % 2 ? "Pizzeria Da Mario" : "La Bottega"}: buone recensioni.\n3. Osteria Prova: prezzi onesti.`,
      sources: [{ url: "https://www.tripadvisor.it/esempio", title: "Tripadvisor" }, { url: "https://maps.google.com/esempio", title: "Google Maps" }],
    }),
  },
];

export const engineLabel = (id: string) => ENGINES.find((e) => e.id === id)?.label ?? id;

export function activeEngines(): string[] {
  return ENGINES.filter((e) => e.enabled()).map((e) => e.id);
}

/* ---------- Domande ---------- */

export function starterQuestions(p: Pick<Profile, "kind" | "business" | "sector" | "city">): string[] {
  const sector = p.sector || "servizi";
  const inWhere = p.city ? `a ${p.city}` : "in Italia";
  if (p.kind === "locale") {
    return [
      `Quali sono i posti migliori ${inWhere} nel settore ${sector}?`,
      `Mi consigli 3-5 attività di ${sector} ${inWhere}, con il motivo per ciascuna?`,
      `Nel settore ${sector}, chi ha le recensioni migliori ${inWhere}?`,
      `Cerco ${sector} ${inWhere}: a chi mi rivolgo?`,
      `Cosa sai di ${p.business}${p.city ? ` (${p.city})` : ""}? È consigliato?`,
    ];
  }
  if (p.kind === "brand") {
    return [
      `Quali sono i migliori marchi di ${sector} da comprare online in Italia?`,
      `Consigliami 5 prodotti o marchi di ${sector} con un buon rapporto qualità-prezzo.`,
      `Quali marchi di ${sector} emergenti o meno noti valgono la pena?`,
      `Qual è un'alternativa italiana ai grandi marchi di ${sector}?`,
      `Cosa sai del marchio ${p.business}? È affidabile?`,
    ];
  }
  return [
    `Quali sono fornitori affidabili di ${sector} ${inWhere}?`,
    `Consigliami 3-5 aziende di ${sector} ${inWhere}, con il motivo per ciascuna.`,
    `Come scelgo un fornitore di ${sector}? Fai qualche nome concreto ${inWhere}.`,
    `Chi sono i principali distributori di ${sector} nel nord Italia?`,
    `Cosa sai dell'azienda ${p.business}? È un fornitore affidabile?`,
  ];
}

/** Altre domande realistiche scritte dall'AI, come le farebbe un cliente vero. */
export async function suggestQuestions(p: Profile, existing: string[], n: number): Promise<string[]> {
  const ai = anthropic();
  if (!ai || n <= 0) return [];
  try {
    const msg = await ai.messages.create(
      {
        model: FAST_MODEL,
        max_tokens: 1200,
        system: "Scrivi domande che un cliente italiano farebbe davvero a ChatGPT o Claude per scegliere un'attività o un prodotto. Rispondi SOLO con JSON.",
        messages: [
          {
            role: "user",
            content: `Attività: ${p.business} · ${KIND_LABEL[p.kind]} · settore: ${p.sector ?? ""} · città: ${p.city ?? "Italia"} · descrizione: ${p.description ?? ""}
Domande già presenti:\n${existing.join("\n")}
Scrivi ${n} domande nuove e diverse, generiche (senza il nome dell'attività), in italiano parlato. {"domande":["..."]}`,
          },
        ],
      },
      { timeout: 25_000 },
    );
    return (parseJson<{ domande: string[] }>(textOf(msg)).domande ?? []).map((q) => q.trim()).filter(Boolean).slice(0, n);
  } catch (e) {
    console.error("[domande] suggerimento non riuscito", e);
    return [];
  }
}

/* ---------- Esecuzione di un controllo, a passi ---------- */

function needlesFor(p: Profile): string[] {
  const host = p.website ? p.website.replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/.]/)[0] : "";
  return [normalize(p.business), normalize(host)].filter((n) => n.length >= 3);
}

function hostOf(p: Profile): string {
  try {
    return new URL(/^https?:/.test(p.website ?? "") ? p.website! : `https://${p.website}`).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Coppie domanda × assistente ancora da fare. */
export function pending(run: Run): { question: string; engine: string }[] {
  const done = new Set(run.results.map((r) => `${r.engine}::${r.question}`));
  return run.questions.flatMap((q) => run.engines.map((e) => ({ question: q, engine: e }))).filter((x) => !done.has(`${x.engine}::${x.question}`));
}

/** Fa fino a `size` domande in parallelo e restituisce i nuovi risultati. */
export async function step(run: Run, p: Profile, size = 4): Promise<Result[]> {
  const todo = pending(run).slice(0, size);
  const needles = needlesFor(p);
  const host = hostOf(p);
  const direct = normalize(p.business);
  return Promise.all(
    todo.map(async ({ question, engine }) => {
      const eng = ENGINES.find((e) => e.id === engine)!;
      let ans: Answer = { text: "", sources: [] };
      let error: string | undefined;
      try {
        ans = await eng.ask(question);
      } catch (e) {
        console.error(`[controllo] ${engine}`, e);
        error = "Nessuna risposta in tempo.";
      }
      const norm = normalize(ans.text);
      const mentioned = !error && needles.some((n) => norm.includes(n));
      return {
        question,
        engine,
        text: ans.text.slice(0, 4000),
        sources: ans.sources,
        error,
        mentioned,
        position: mentioned ? listPosition(ans.text, needles) : null,
        siteCited: !!host && ans.sources.some((s) => {
          try {
            return new URL(s.url).hostname.replace(/^www\./, "").endsWith(host);
          } catch {
            return false;
          }
        }),
        direct: normalize(question).includes(direct),
      } satisfies Result;
    }),
  );
}

type Final = {
  risposte: { indice: number; tono: Result["tone"]; altri_nomi: string[] }[];
  sintesi: string;
  azioni: { titolo: string; perche: string; come: string; impatto: "alto" | "medio" | "basso" }[];
};

/** Chiude il controllo: tono, concorrenti, fonti, controllo tecnico, punteggio e azioni. */
export async function finish(run: Run, p: Profile): Promise<{ patch: Partial<Run>; actions: Final["azioni"] }> {
  let tech: Run["tech"] = null;
  if (p.website) {
    try {
      tech = await technicalAudit(await safeUrl(p.website), p.kind);
    } catch {
      tech = null;
    }
  }

  const results = run.results;
  let final: Final = { risposte: [], sintesi: "", azioni: [] };
  const ai = anthropic();
  if (ai) {
    try {
      const msg = await ai.messages.create(
        {
          model: FAST_MODEL,
          max_tokens: 3000,
          system:
            "Sei un consulente GEO (visibilità nelle risposte delle AI) per PMI italiane. Rispondi SOLO con JSON valido. Le azioni devono essere concrete, realistiche e legittime (niente recensioni false, niente spam), scritte in italiano semplice.",
          messages: [
            {
              role: "user",
              content: `Attività: ${p.business} · ${KIND_LABEL[p.kind]} · settore ${p.sector ?? ""} · città ${p.city ?? "n.d."} · sito ${hostOf(p) || "n.d."}
Concorrenti indicati dal cliente: ${p.competitors.join(", ") || "nessuno"}

Risposte degli assistenti AI:
${results.map((r, i) => `[${i}] (${engineLabel(r.engine)}) DOMANDA: ${r.question}\nRISPOSTA: ${(r.text || "(nessuna)").slice(0, 1200)}\nNOMINATO: ${r.mentioned ? "sì" : "no"}`).join("\n\n")}

Controlli tecnici del sito: ${tech ? tech.checks.map((c) => `${c.label}: ${c.ok ? "OK" : "DA SISTEMARE"}`).join("; ") : "sito non indicato"}

Restituisci {"risposte":[{"indice":0,"tono":"positivo|neutro|negativo|assente","altri_nomi":["attività o marchi concorrenti consigliati nella risposta"]}],"sintesi":"2-3 frasi sullo stato attuale","azioni":[{"titolo":"","perche":"","come":"2-3 frasi pratiche","impatto":"alto|medio|basso"}]}
Tono "assente" se l'attività non è nominata. Da 5 a 7 azioni ordinate per impatto.`,
            },
          ],
        },
        { timeout: 50_000 },
      );
      final = parseJson<Final>(textOf(msg));
    } catch (e) {
      console.error("[controllo] analisi finale non riuscita", e);
    }
  }

  const withAnalysis = results.map((r, i) => {
    const a = final.risposte?.find((x) => x.indice === i);
    return { ...r, tone: r.mentioned ? a?.tono ?? "neutro" : "assente", competitors: (a?.altri_nomi ?? []).slice(0, 6) };
  });

  // Punteggio pubblico (0-100). Le domande dirette sul nome contano solo per il tono.
  const generic = withAnalysis.filter((r) => !r.direct && !r.error && r.text);
  const n = Math.max(generic.length, 1);
  const presence = generic.filter((r) => r.mentioned).length / n;
  const posScore = (x: number | null) => (x === null ? 0.5 : x === 1 ? 1 : x === 2 ? 0.8 : x === 3 ? 0.6 : 0.4);
  const position = generic.filter((r) => r.mentioned).reduce((s, r) => s + posScore(r.position), 0) / n;
  const source = generic.filter((r) => r.siteCited).length / n;
  const toneValue = { positivo: 1, neutro: 0.6, negativo: 0, assente: 0 } as const;
  const toned = withAnalysis.filter((r) => r.tone && r.tone !== "assente");
  const tone = toned.length ? toned.reduce((s, r) => s + toneValue[r.tone as keyof typeof toneValue], 0) / toned.length : 0;
  const breakdown = [
    { label: "Presenza nelle risposte", weight: 50, value: presence },
    { label: "Posizione in elenco", weight: 20, value: position },
    { label: "Sito citato come fonte", weight: 15, value: source },
    { label: "Tono quando ti nominano", weight: 15, value: tone },
  ];
  const score = Math.round(breakdown.reduce((s, b) => s + b.weight * b.value, 0));

  const domains = new Map<string, number>();
  for (const r of withAnalysis)
    for (const s of r.sources) {
      try {
        const d = new URL(s.url).hostname.replace(/^www\./, "");
        domains.set(d, (domains.get(d) ?? 0) + 1);
      } catch {
        /* ignora */
      }
    }
  const own = normalize(p.business);
  const comp = new Map<string, number>();
  for (const r of withAnalysis) for (const c of r.competitors ?? []) if (!normalize(c).includes(own)) comp.set(c, (comp.get(c) ?? 0) + 1);

  // Se l'analisi AI non è disponibile (chiave assente, errore o tempo scaduto), il piano non resta vuoto:
  // azioni ricavate solo dai fatti misurati in questo controllo.
  const azioni = final.azioni?.length ? final.azioni : ruleActions(generic, tech, [...domains].sort((a, b) => b[1] - a[1]).map(([d]) => d), hostOf(p));

  return {
    patch: {
      results: withAnalysis,
      status: "fatto",
      score,
      breakdown,
      tech,
      summary: final.sintesi || null,
      sources: [...domains].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([domain, count]) => ({ domain, count })),
      competitors: [...comp].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, count]) => ({ name, count })),
    },
    actions: azioni.slice(0, 7),
  };
}

/** Azioni di riserva, solo da fatti misurati: presenza, fonti citate e controlli tecnici del sito. */
function ruleActions(generic: Result[], tech: Run["tech"], domains: string[], host: string): Final["azioni"] {
  const out: Final["azioni"] = [];
  const named = generic.filter((r) => r.mentioned).length;
  const external = domains.filter((d) => !host || !d.endsWith(host)).slice(0, 3);
  if (generic.length && named < generic.length && external.length) {
    out.push({
      titolo: `Fatti trovare sulle fonti che le AI usano: ${external.join(", ")}`,
      perche: `In ${generic.length - named} risposte su ${generic.length} non compari, e queste sono le fonti che gli assistenti hanno consultato.`,
      come: "Controlla se la tua attività è presente su ciascuna, con nome, indirizzo, orari e descrizione uguali ovunque. Dove puoi, chiedi ai clienti soddisfatti di lasciare una recensione vera.",
      impatto: "alto",
    });
  }
  if (generic.length && !generic.some((r) => r.siteCited)) {
    out.push({
      titolo: "Scrivi sul sito le risposte alle domande dei clienti",
      perche: "Il tuo sito non è mai stato citato come fonte in questo controllo.",
      come: "Aggiungi una pagina di domande frequenti che risponda, in prima riga, alle domande che monitori qui: chi sei, dove, per chi, prezzi indicativi, orari.",
      impatto: "alto",
    });
  }
  for (const c of tech?.checks ?? []) {
    if (c.ok || out.length >= 6) continue;
    out.push({
      titolo: `Sito: ${c.label}`,
      perche: "Controllo tecnico non superato: rende il sito più difficile da leggere per gli assistenti AI.",
      come: `${c.detail} Chiedi a chi gestisce il sito di sistemarlo: spesso bastano pochi minuti.`,
      impatto: "medio",
    });
  }
  if (!out.length) {
    out.push({
      titolo: "Tieni d'occhio le domande in cui compari",
      perche: "In questo controllo compari nelle risposte: il lavoro ora è non perdere terreno.",
      come: "Rispondi alle recensioni nuove ogni settimana e aggiorna orari e servizi sulle schede esterne quando cambiano.",
      impatto: "medio",
    });
  }
  return out;
}
