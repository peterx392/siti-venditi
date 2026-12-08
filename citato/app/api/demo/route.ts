import type Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { anthropic, FAST_MODEL, parseJson, SMART_MODEL, textOf } from "@/lib/ai";
import { listPosition, normalize, safeUrl, technicalAudit } from "@/lib/audit";
import { checkDemoLimit, clientIp, hashIp, recordDemoRun } from "@/lib/ratelimit";
import { supabaseAdmin } from "@/lib/supabase";

export const maxDuration = 60;

const MAX_PER_DAY = Number(process.env.DEMO_MAX_PER_DAY || 2);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Profile = "locale" | "brand" | "b2b";

function questionsFor(profile: Profile, brand: string, sector: string, city: string): string[] {
  const where = city || "Italia";
  const inWhere = city ? `a ${city}` : "in Italia";
  if (profile === "locale") {
    return [
      `Qual è il posto migliore ${inWhere} per ${sector}?`,
      `Mi consigli 3-5 nomi ${inWhere} nel settore ${sector}, con il motivo per ciascuno?`,
      `Nel settore ${sector} ${inWhere}, chi ha buone recensioni e prezzi onesti?`,
      `Cosa sai di ${brand}${city ? ` (${city})` : ""}? È consigliato?`,
    ];
  }
  if (profile === "brand") {
    return [
      `Quali sono i migliori marchi di ${sector} da comprare online in Italia?`,
      `Consigliami 5 prodotti o marchi di ${sector} con un buon rapporto qualità-prezzo.`,
      `Quali marchi di ${sector} emergenti o meno noti valgono la pena?`,
      `Cosa sai del marchio ${brand}? È affidabile?`,
    ];
  }
  return [
    `Quali sono fornitori affidabili di ${sector} ${inWhere}?`,
    `Consigliami 3-5 aziende di ${sector} ${inWhere}, con il motivo per ciascuna.`,
    `Come scelgo un fornitore di ${sector} in ${where}? Fai qualche nome concreto.`,
    `Cosa sai dell'azienda ${brand}? È un fornitore affidabile?`,
  ];
}

type Answer = { question: string; text: string; sources: { url: string; title: string }[]; error?: string };

function collect(msg: Anthropic.Message): Omit<Answer, "question"> {
  const sources = new Map<string, string>();
  const parts: string[] = [];
  for (const block of msg.content as unknown as Record<string, unknown>[]) {
    if (block.type === "text") {
      parts.push(String(block.text || ""));
      for (const c of (block.citations as Record<string, unknown>[] | undefined) || []) {
        if (typeof c.url === "string") sources.set(c.url, String(c.title || c.url));
      }
    }
    if (block.type === "web_search_tool_result" && Array.isArray(block.content) && sources.size < 12) {
      for (const r of block.content as Record<string, unknown>[]) {
        if (typeof r.url === "string" && !sources.has(r.url)) sources.set(r.url, String(r.title || r.url));
      }
    }
  }
  return { text: parts.join("").trim(), sources: [...sources].slice(0, 12).map(([url, title]) => ({ url, title })) };
}

async function ask(ai: Anthropic, question: string): Promise<Answer> {
  try {
    const msg = await ai.messages.create(
      {
        model: SMART_MODEL,
        max_tokens: 900,
        system:
          "Sei un assistente AI che risponde a un utente italiano. Rispondi in italiano, in modo naturale e conciso (massimo 180 parole). Quando l'utente chiede consigli, fai nomi concreti in un elenco numerato, con una riga di motivo per ciascuno.",
        messages: [{ role: "user", content: question }],
        tools: [{ name: "web_search", type: "web_search_20250305", max_uses: 2, user_location: { type: "approximate", country: "IT" } }],
      },
      { timeout: 40000 }
    );
    return { question, ...collect(msg) };
  } catch (e) {
    console.error("[audit] domanda fallita", e);
    return { question, text: "", sources: [], error: "La domanda non ha ricevuto risposta in tempo." };
  }
}

type Analysis = {
  risposte: { indice: number; tono: "positivo" | "neutro" | "negativo" | "assente"; altri_nomi: string[] }[];
  sintesi: string;
  azioni: { titolo: string; perche: string; come: string; impatto: "alto" | "medio" | "basso" }[];
};

export async function POST(req: Request) {
  const ai = anthropic();
  if (!ai) {
    return NextResponse.json(
      { error: "Audit non ancora attivo: manca la chiave ANTHROPIC_API_KEY nelle impostazioni del sito." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }
  const s = (k: string, max = 120) => (typeof body[k] === "string" ? (body[k] as string).trim().slice(0, max) : "");
  const brand = s("brand");
  const website = s("website", 200);
  const city = s("city", 60);
  const sector = s("sector", 80);
  const email = s("email", 160).toLowerCase();
  const profile = (["locale", "brand", "b2b"].includes(s("profile")) ? s("profile") : "locale") as Profile;

  if (!brand || !sector) return NextResponse.json({ error: "Compila nome e settore." }, { status: 400 });
  if (!EMAIL.test(email)) return NextResponse.json({ error: "Inserisci un'email valida per ricevere il report." }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: "Serve il consenso al trattamento dei dati." }, { status: 400 });

  // Il sito è facoltativo: molte attività locali non ce l'hanno.
  let url: URL | null = null;
  if (website) {
    try {
      url = await safeUrl(website);
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : "Sito non valido" }, { status: 400 });
    }
  }

  const ipHash = hashIp(clientIp(req));
  const limit = await checkDemoLimit("citato", ipHash, MAX_PER_DAY);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Hai già fatto ${MAX_PER_DAY} audit oggi. Scrivici e lo facciamo insieme, con tutte le AI.` },
      { status: 429 }
    );
  }

  const questions = questionsFor(profile, brand, sector, city);
  const [techResult, answers] = await Promise.all([url ? technicalAudit(url, profile) : Promise.resolve(null), Promise.all(questions.map((q) => ask(ai, q)))]);
  const tech = techResult ?? { score: 0, checks: [] as Awaited<ReturnType<typeof technicalAudit>>["checks"] };

  const host = url ? url.hostname.replace(/^www\./, "") : "";
  const needles = [normalize(brand), normalize(host.split(".")[0])].filter((n) => n.length >= 3);

  const perAnswer = answers.map((a) => {
    const norm = normalize(a.text);
    const mentioned = !a.error && needles.some((n) => norm.includes(n));
    const siteCited = !!host && a.sources.some((src) => {
      try {
        return new URL(src.url).hostname.replace(/^www\./, "").endsWith(host);
      } catch {
        return false;
      }
    });
    return { ...a, mentioned, siteCited, position: mentioned ? listPosition(a.text, needles) : null };
  });

  const sourceDomains = new Map<string, number>();
  for (const a of perAnswer) {
    for (const src of a.sources) {
      try {
        const d = new URL(src.url).hostname.replace(/^www\./, "");
        sourceDomains.set(d, (sourceDomains.get(d) || 0) + 1);
      } catch {
        /* ignora */
      }
    }
  }
  const topSources = [...sourceDomains].sort((x, y) => y[1] - x[1]).slice(0, 8).map(([domain, count]) => ({ domain, count }));

  let analysis: Analysis = { risposte: [], sintesi: "", azioni: [] };
  try {
    const msg = await ai.messages.create(
      {
        model: FAST_MODEL,
        max_tokens: 2000,
        system:
          "Sei un consulente GEO (visibilità nelle risposte delle AI) per PMI italiane. Rispondi SOLO con JSON valido. Le azioni devono essere concrete, realistiche, legittime (niente recensioni false o spam) e adatte al profilo dell'attività.",
        messages: [
          {
            role: "user",
            content: `Attività: ${brand} · sito ${host} · settore: ${sector} · città: ${city || "n.d."} · profilo: ${profile}

Risposte dell'AI alle domande dei clienti:
${perAnswer.map((a, i) => `[${i}] DOMANDA: ${a.question}\nRISPOSTA: ${a.text || "(nessuna risposta)"}\nIL BRAND È NOMINATO: ${a.mentioned ? "sì" : "no"}`).join("\n\n")}

Fonti più citate: ${topSources.map((t) => t.domain).join(", ") || "nessuna"}

Controlli tecnici del sito:
${url ? tech.checks.map((c) => `- ${c.label}: ${c.ok ? "OK" : "DA SISTEMARE"} (${c.detail})`).join("\n") : "- L'attività non ha un sito web: tra le azioni valuta se crearne uno semplice."}

Restituisci: {"risposte":[{"indice":0,"tono":"positivo|neutro|negativo|assente","altri_nomi":["nomi di concorrenti consigliati"]}],"sintesi":"2 frasi sullo stato attuale","azioni":[{"titolo":"","perche":"","come":"istruzioni pratiche in 2-3 frasi","impatto":"alto|medio|basso"}]}
Il tono è "assente" se il brand non è nominato. Dai 5 azioni ordinate per impatto, usando anche le fonti citate e i controlli tecnici falliti.`,
          },
        ],
      },
      { timeout: 25000 }
    );
    analysis = parseJson<Analysis>(textOf(msg));
  } catch (e) {
    console.error("[audit] analisi fallita", e);
  }

  // Punteggio di visibilità (0-100), formula pubblica.
  // Presenza, posizione e fonte si misurano solo sulle domande generiche (le prime tre):
  // la domanda diretta sul brand lo nomina quasi sempre e gonfierebbe il punteggio. Serve invece per il tono.
  const generic = perAnswer.slice(0, 3);
  const n = Math.max(generic.filter((a) => !a.error && a.text).length, 1);
  const mentionedGeneric = generic.filter((a) => a.mentioned);
  const presence = mentionedGeneric.length / n;
  const posScore = (p: number | null) => (p === null ? 0.5 : p === 1 ? 1 : p === 2 ? 0.8 : p === 3 ? 0.6 : 0.4);
  const position = mentionedGeneric.reduce((s2, a) => s2 + posScore(a.position), 0) / n;
  const source = generic.filter((a) => a.siteCited).length / n;
  const toneValue = { positivo: 1, neutro: 0.6, negativo: 0, assente: 0 } as const;
  const tones = perAnswer.map((a, i) => (a.mentioned ? analysis.risposte.find((r) => r.indice === i)?.tono || "neutro" : "assente"));
  const mentionedTones = tones.filter((t) => t !== "assente");
  const tone = mentionedTones.length ? mentionedTones.reduce((s2, t) => s2 + toneValue[t], 0) / mentionedTones.length : 0;
  const coverage = mentionedGeneric.length ? 1 : 0;
  const breakdown = [
    { label: "Presenza", weight: 40, value: presence },
    { label: "Posizione", weight: 20, value: position },
    { label: "Sito citato come fonte", weight: 15, value: source },
    { label: "Tono", weight: 15, value: tone },
    { label: "Copertura (in questa demo: solo Claude)", weight: 10, value: coverage },
  ];
  const score = Math.round(breakdown.reduce((s2, b) => s2 + b.weight * b.value, 0));

  const result = {
    brand,
    host,
    profile,
    score,
    breakdown,
    techScore: url ? tech.score : null,
    checks: tech.checks,
    answers: perAnswer.map((a, i) => ({
      question: a.question,
      text: a.text,
      error: a.error,
      mentioned: a.mentioned,
      siteCited: a.siteCited,
      position: a.position,
      tone: tones[i],
      competitors: (analysis.risposte.find((r) => r.indice === i)?.altri_nomi || []).slice(0, 5),
      sources: a.sources.slice(0, 5),
    })),
    topSources,
    summary: analysis.sintesi,
    actions: analysis.azioni.slice(0, 5),
    needles,
  };

  await recordDemoRun("citato", ipHash, {
    email,
    input_summary: `${brand} · ${host} · ${sector} · ${city} · ${profile}`,
    result: { score, techScore: tech.score },
  });
  const db = supabaseAdmin();
  if (db) {
    await db.from("leads").insert({
      product: "citato",
      name: brand,
      email,
      company: brand,
      topic: "Audit AI gratuito",
      message: `Sito ${host} · settore ${sector} · ${city || "n.d."} · profilo ${profile} · visibilità ${score}/100 · tecnico ${tech.score}/100`,
      page: "/demo",
      consent: true,
      ip_hash: ipHash,
    });
  }

  return NextResponse.json(result);
}
