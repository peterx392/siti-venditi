import type Anthropic from "@anthropic-ai/sdk";
import type { Account } from "./account";
import { anthropic, fileToBlock, parseJson, SMART_MODEL, textOf, type UploadedFile } from "./ai";
import { KNOWLEDGE_DATE, ppwrFacts } from "./ppwr";

export * from "./fascicolo-types";
import type { Article, CheckItem, Component, Status, Supplier } from "./fascicolo-types";

/* ---------- Checklist PPWR ---------- */

/** Voci del fascicolo. I riferimenti vengono dai fatti verificati in lib/ppwr.ts. */
export const CHECKS: { key: string; label: string; ref: string; help: string }[] = [
  {
    key: "dichiarazione_ue",
    label: "Dichiarazione UE di conformità",
    ref: "artt. 15 e 39, All. VIII",
    help: "La redige il fabbricante per l'intera unità di imballaggio, componenti compresi.",
  },
  {
    key: "doc_tecnica",
    label: "Documentazione tecnica",
    ref: "art. 15, All. VII",
    help: "Il fornitore deve mettere a disposizione le informazioni necessarie al fabbricante.",
  },
  {
    key: "componenti",
    label: "Componenti e materiali completi",
    ref: "art. 39",
    help: "Tutti i componenti: corpo, chiusure, etichette, adesivi, inchiostri.",
  },
  {
    key: "sostanze",
    label: "Sostanze e metalli pesanti",
    ref: "art. 5",
    help: "Somma di piombo, cadmio, mercurio e cromo esavalente entro i limiti; sostanze preoccupanti ridotte al minimo.",
  },
  {
    key: "pfas",
    label: "PFAS (contatto con alimenti)",
    ref: "art. 5",
    help: "Serve solo se l'imballaggio è a contatto con alimenti.",
  },
  {
    key: "riciclabilita",
    label: "Informazioni sulla riciclabilità",
    ref: "art. 6",
    help: "Principio generale dal 12/08/2026; criteri di progettazione dal 2030.",
  },
  {
    key: "etichettatura",
    label: "Etichettatura ambientale",
    ref: "art. 12",
    help: "Armonizzata UE dal 12/08/2028; fino ad allora valgono le regole italiane.",
  },
  {
    key: "riutilizzo",
    label: "Dati sul riutilizzo",
    ref: "conservazione 10 anni",
    help: "Serve solo per imballaggi riutilizzabili: la documentazione va conservata 10 anni.",
  },
];

export function emptyChecklist(): CheckItem[] {
  return CHECKS.map((c) => ({ key: c.key, label: c.label, status: "mancante", note: "", ref: c.ref, source: null }));
}

const RANK: Record<Status, number> = { presente: 3, da_verificare: 2, mancante: 1, non_applicabile: 0 };

/** Applica i flag dell'articolo (alimenti, riutilizzabile) e calcola la completezza. */
export function normalize(a: Pick<Article, "checklist" | "food_contact" | "reusable">): { checklist: CheckItem[]; completeness: number } {
  const byKey = new Map((a.checklist ?? []).map((c) => [c.key, c]));
  const checklist = CHECKS.map((c) => {
    const cur = byKey.get(c.key) ?? { key: c.key, label: c.label, status: "mancante" as Status, note: "", ref: c.ref, source: null };
    const notNeeded = (c.key === "pfas" && !a.food_contact) || (c.key === "riutilizzo" && !a.reusable);
    if (notNeeded) return { ...cur, label: c.label, ref: c.ref, status: "non_applicabile" as Status };
    return { ...cur, label: c.label, ref: c.ref, status: cur.status === "non_applicabile" ? ("mancante" as Status) : cur.status };
  });
  const relevant = checklist.filter((c) => c.status !== "non_applicabile");
  const score = relevant.reduce((n, c) => n + (c.status === "presente" ? 1 : c.status === "da_verificare" ? 0.5 : 0), 0);
  return { checklist, completeness: relevant.length ? Math.round((score / relevant.length) * 100) : 0 };
}

/** Unisce una nuova analisi senza peggiorare voci già confermate da altri documenti. */
export function mergeChecklist(old: CheckItem[], fresh: CheckItem[]): CheckItem[] {
  const byKey = new Map(old.map((c) => [c.key, c]));
  return fresh.map((n) => {
    const o = byKey.get(n.key);
    if (!o) return n;
    return RANK[o.status] > RANK[n.status] ? o : n;
  });
}

export function roleFor(ownBrand: boolean, current: Article["role"]): Article["role"] {
  if (ownBrand) return "fabbricante";
  return current === "fabbricante" ? "da_capire" : current;
}

/* ---------- Analisi AI di una scheda ---------- */

export type Analysis = {
  article: { name: string; code: string | null; supplier: string | null; use: string };
  components: Component[];
  checks: { key: string; status: Status; note: string }[];
  missing: string[];
  summary: string;
  email: { subject: string; body: string };
  docKind: string;
  docDate: string | null;
};

const SYSTEM = `Sei l'assistente di Dichiaro: aiuti distributori italiani a organizzare la documentazione PPWR di un articolo di imballaggio.

Usa ESCLUSIVAMENTE i fatti verificati qui sotto per i riferimenti normativi. Non affermare mai che un imballaggio "è conforme": dici solo se un documento o un dato è presente, da verificare o mancante.

${ppwrFacts}

Voci da valutare (usa esattamente queste chiavi): ${CHECKS.map((c) => `${c.key} (${c.label})`).join("; ")}.
Stati: "presente" se il documento contiene davvero il dato o la dichiarazione richiesta; "da_verificare" se c'è un'indicazione parziale, vecchia (es. riferita alla direttiva 94/62/CE) o non firmata; "mancante" se non c'è.

Rispondi SOLO con JSON:
{"article":{"name":"","code":null,"supplier":null,"use":""},
 "components":[{"name":"","material":"","note":""}],
 "checks":[{"key":"dichiarazione_ue","status":"mancante","note":"frase breve"}],
 "missing":["dato o documento da chiedere, frase breve"],
 "summary":"2 frasi semplici su com'è messo il fascicolo",
 "email":{"subject":"","body":"email cortese e breve al fornitore che chiede esattamente i dati e documenti mancanti, firmata con [Nome] e [Azienda]"},
 "docKind":"scheda tecnica|dichiarazione di conformità|certificato|altro",
 "docDate":"AAAA-MM-GG o null"}`;

/** Lettura minima senza AI: codice articolo, nome e fornitore dalle righe del testo. */
export function guessFromText(text: string): { code: string | null; name: string | null; supplier: string | null } {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const supplierLine = lines.find((l) => /^(fornitore|produttore|fabbricante|ditta)\s*:/i.test(l));
  const headed = lines[0]?.match(/^scheda tecnica\s*[–—-]\s*(.+)$/i)?.[1];
  const supplier = (supplierLine ? supplierLine.replace(/^[^:]+:\s*/, "") : headed ?? "").slice(0, 120).trim() || null;
  const codeRe = /\b([A-Z]{2,6}[-/]?\d{2,6}(?:[-/][A-Z0-9]{1,6})?)\b/;
  const codeLine = lines.find((l) => codeRe.test(l) && !/^(revisione|rev\.|data)\b/i.test(l));
  const code = codeLine?.match(codeRe)?.[1] ?? null;
  let name: string | null = null;
  if (codeLine && code) {
    name = codeLine.slice(codeLine.indexOf(code) + code.length).replace(/^[\s:·.\-–]+/, "").split(/[.;]/)[0].trim() || null;
  }
  if (!name) {
    const art = lines.find((l) => /^(articolo|prodotto|descrizione)\s*:/i.test(l));
    name = art ? art.replace(/^[^:]+:\s*/, "").trim() || null : null;
  }
  return { code, name: name ? name.slice(0, 120) : null, supplier };
}

/**
 * Lettura di riserva senza AI (o quando l'AI non risponde): cerca nel testo le voci della checklist.
 * Non segna mai "presente": senza una lettura vera possiamo dire solo che il testo ne parla, quindi "da verificare".
 * Le frasi "non allegata", "non disponibile" restano "mancante" con la nota che lo dice.
 */
const TEXT_SIGNS: { key: string; re: RegExp; note: string }[] = [
  { key: "dichiarazione_ue", re: /dichiarazione\s+(?:ue\s+|ce\s+)?di\s+conformit/i, note: "Il testo cita una dichiarazione di conformità: controlla che sia quella UE ai sensi del Reg. (UE) 2025/40, firmata e datata." },
  { key: "doc_tecnica", re: /documentazione\s+tecnica|fascicolo\s+tecnico/i, note: "Il testo cita la documentazione tecnica: controlla che il fornitore la metta a disposizione." },
  { key: "sostanze", re: /metalli\s+pesanti|piombo|cadmio|mercurio|cromo\s+esavalente|svhc|sostanze\s+(?:preoccupanti|pericolose)/i, note: "Il testo parla di sostanze o metalli pesanti: verifica valori e data." },
  { key: "pfas", re: /\bpfas\b|sostanze\s+per-?\s*e\s+polifluoro|fluorurat/i, note: "Il testo parla di PFAS: verifica il dato." },
  { key: "riciclabilita", re: /riciclabil|raccolta\s+(?:differenziata|della\s+carta|della\s+plastica|del\s+vetro)|conferire\s+nella/i, note: "Il testo dà indicazioni sulla riciclabilità: verifica che siano complete." },
  { key: "etichettatura", re: /etichettatura\s+ambientale|codic[ei]\s+(?:di\s+)?identificazione|decisione\s+97\/129|d\.?\s?lgs\.?\s*116/i, note: "Il testo parla di etichettatura ambientale: verifica codici e indicazioni." },
  { key: "riutilizzo", re: /riutilizzabil|cicli\s+di\s+riutilizzo|rotazioni/i, note: "Il testo parla di riutilizzo: verifica il numero di rotazioni e il sistema." },
];
const NOT_THERE = /\b(?:non\s+(?:allegat[aoie]|disponibil[ei]|present[ei]|fornit[aoie])|mancant[ei]|da\s+richiedere)\b/i;
const OLD_RULES = /94\/62|direttiva\s+imballaggi/i;

export function readWithoutAi(text: string): { checks: Analysis["checks"]; components: Component[] } {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const checks: Analysis["checks"] = [];
  for (const sign of TEXT_SIGNS) {
    const line = lines.find((l) => sign.re.test(l));
    if (!line) continue;
    if (NOT_THERE.test(line)) checks.push({ key: sign.key, status: "mancante", note: `Il documento dice: «${line.slice(0, 140)}».` });
    else if (OLD_RULES.test(line)) checks.push({ key: sign.key, status: "da_verificare", note: "Riferita alla vecchia direttiva 94/62/CE: va aggiornata al Reg. (UE) 2025/40." });
    else checks.push({ key: sign.key, status: "da_verificare", note: sign.note });
  }
  // Componenti: righe "- Nome: materiale" (di solito sotto "Composizione").
  const components: Component[] = [];
  for (const l of lines) {
    const m = l.match(/^[-•*·]\s*([^:]{2,60}):\s*(.{2,140})$/);
    if (m) components.push({ name: m[1].trim(), material: m[2].trim(), note: "" });
  }
  if (components.length >= 2) {
    checks.push({
      key: "componenti",
      status: "da_verificare",
      note: `${components.length} componenti letti dal testo: controlla che ci siano anche chiusure, etichette, adesivi e inchiostri.`,
    });
  }
  return { checks, components: components.slice(0, 30) };
}

function withoutAi(input: AnalyzeInput, why: string): Analysis {
  const guess = guessFromText(input.text);
  const read = input.text ? readWithoutAi(input.text) : { checks: [], components: [] };
  const found = read.checks.filter((c) => c.status !== "mancante").length;
  return {
    article: {
      name: input.known?.name || guess.name || input.file?.name?.replace(/\.[a-z]+$/i, "") || "Nuovo articolo",
      code: input.known?.code ?? guess.code,
      supplier: guess.supplier,
      use: "",
    },
    components: read.components,
    checks: read.checks,
    missing: [],
    summary: found
      ? `${why} Il testo cita ${found} ${found === 1 ? "voce" : "voci"} della checklist: le trovi «Da verificare», controllale tu.`
      : `${why} Compila le voci a mano.`,
    email: { subject: "", body: "" },
    docKind: /dichiarazione/i.test(input.text.slice(0, 300)) ? "dichiarazione di conformità" : /scheda\s+tecnica/i.test(input.text.slice(0, 300)) ? "scheda tecnica" : "altro",
    docDate: null,
  };
}

export type AnalyzeInput = {
  text: string;
  file: UploadedFile | null;
  flags: { own_brand: boolean; food_contact: boolean; reusable: boolean };
  known?: { name?: string; code?: string };
};

export async function analyzeSheet(input: AnalyzeInput): Promise<{ ok: true; data: Analysis; usedAi: boolean } | { ok: false; error: string; status: number }> {
  const ai = anthropic();
  // Senza AI l'app resta usabile: codice, nome, fornitore, componenti e voci citate si ricavano dal testo.
  if (!ai) return { ok: true, usedAi: false, data: withoutAi(input, "Analisi automatica non attiva.") };
  const content: Anthropic.ContentBlockParam[] = [];
  if (input.file) {
    const block = fileToBlock(input.file);
    if (!block) return { ok: false, error: "Formato non supportato: usa PDF, foto (JPG, PNG, WEBP) o TXT.", status: 415 };
    content.push(block);
  }
  content.push({
    type: "text",
    text: `DATI DELL'ARTICOLO:
- Marchio dell'utente o del suo cliente stampato sull'imballaggio: ${input.flags.own_brand ? "sì" : "no"}
- Contatto con alimenti: ${input.flags.food_contact ? "sì" : "no"}
- Riutilizzabile: ${input.flags.reusable ? "sì" : "no"}
${input.known?.name ? `- Articolo già in archivio: ${input.known.code ?? ""} ${input.known.name}` : ""}
Data di oggi: ${KNOWLEDGE_DATE}.

DOCUMENTO:
${input.text || "(vedi il documento allegato)"}`,
  });
  try {
    const msg = await ai.messages.create(
      { model: SMART_MODEL, max_tokens: 3500, system: SYSTEM, messages: [{ role: "user", content }] },
      { timeout: 55_000 },
    );
    const data = parseJson<Analysis>(textOf(msg));
    data.checks = (data.checks ?? []).filter((c) => CHECKS.some((k) => k.key === c.key));
    data.components = (data.components ?? []).slice(0, 30);
    return { ok: true, data, usedAi: true };
  } catch (err) {
    console.error("[analisi] errore", err);
    // Con il testo a disposizione non perdiamo il lavoro: lettura di riserva, da ripetere con l'AI più tardi.
    if (input.text) return { ok: true, usedAi: false, data: withoutAi(input, "L'analisi automatica non ha risposto: riprova più tardi per una lettura completa.") };
    return { ok: false, error: "L'analisi non è riuscita. Riprova tra qualche secondo.", status: 502 };
  }
}

export function checklistFromAnalysis(a: Analysis, source: string): CheckItem[] {
  const byKey = new Map(a.checks.map((c) => [c.key, c]));
  return CHECKS.map((c) => {
    const x = byKey.get(c.key);
    return {
      key: c.key,
      label: c.label,
      status: (x?.status ?? "mancante") as Status,
      note: x?.note ?? "",
      ref: c.ref,
      source: x && x.status !== "mancante" ? source : null,
    };
  });
}

/* ---------- Richiesta al fornitore ---------- */

export function requestTemplate(account: Account, supplier: Supplier | null, articles: Article[]): { subject: string; body: string } {
  const lines = articles.map((a) => {
    const gaps = a.checklist.filter((c) => c.status === "mancante" || c.status === "da_verificare").map((c) => c.label.toLowerCase());
    return `- ${a.code} ${a.name}: ${gaps.length ? gaps.join(", ") : "conferma dei documenti già inviati"}`;
  });
  return {
    subject: `Documentazione PPWR (Reg. UE 2025/40) per ${articles.length === 1 ? `l'articolo ${articles[0].code}` : `${articles.length} articoli`}`,
    body: `Buongiorno${supplier?.contact ? ` ${supplier.contact}` : ""},

per completare la documentazione richiesta dal Regolamento (UE) 2025/40 sugli imballaggi (PPWR), vi chiediamo cortesemente i seguenti documenti e dati:

${lines.join("\n")}

In particolare ci servono la dichiarazione UE di conformità (Allegato VIII), dove siete voi il fabbricante, e le informazioni della documentazione tecnica (Allegato VII), compresi tutti i componenti (adesivi, inchiostri, chiusure, etichette).

Potete rispondere a questa email con i file in allegato. Grazie per la collaborazione.

Cordiali saluti
${account.company ?? "[La tua azienda]"}`,
  };
}
