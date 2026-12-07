import type Anthropic from "@anthropic-ai/sdk";
import type { Account } from "./account";
import { anthropic, fileToBlock, FAST_MODEL, parseJson, textOf, type UploadedFile } from "./ai";
import { insert, select } from "./db";

/* ---------- Tipi ---------- */

export type CatalogRow = { id: string; code: string; description: string; unit: string | null; pack: string | null; keywords: string | null };
export type Customer = { id: string; name: string; email: string | null; code: string | null; notes: string | null; created_at: string };
export type Alias = { id: string; customer_id: string | null; phrase: string; code: string; created_at: string };

export type OrderLine = {
  raw: string;
  code: string | null;
  description: string | null;
  qty: number | null;
  unit: string | null;
  confidence: "alta" | "media" | "bassa";
  reason: string;
  alternatives: string[];
  /** Codice proposto dall'AI: serve a capire cosa ha corretto l'operatore. */
  ai_code?: string | null;
};

export type Order = {
  id: string;
  created_at: string;
  customer_id: string | null;
  customer_name: string | null;
  source: string | null;
  reference: string | null;
  delivery: string | null;
  notes: string | null;
  raw_excerpt: string | null;
  status: "da_verificare" | "confermato" | "esportato" | "scartato";
  lines: OrderLine[];
  corrections: number;
  confirmed_at: string | null;
  exported_at: string | null;
};

export const STATUS_LABEL: Record<Order["status"], string> = {
  da_verificare: "Da verificare",
  confermato: "Confermato",
  esportato: "Esportato",
  scartato: "Scartato",
};

export const STATUS_BADGE: Record<Order["status"], string> = {
  da_verificare: "badge-warn",
  confermato: "badge-ok",
  esportato: "badge-neutral",
  scartato: "badge-neutral",
};

/* ---------- Abbinamento semplice (senza AI o come rete di sicurezza) ---------- */

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9×x.,]+/g, " ")
    .trim();
}

function tokens(s: string) {
  return new Set(norm(s).split(" ").filter((t) => t.length > 1));
}

/** Taglia chiesta nel testo ("tg L", "taglia XL", "tg. 9"): una lettera da sola è troppo corta per i token. */
const SIZE_IN_TEXT = /\b(?:tg|tgl|taglia|size|mis(?:ura)?)\.?\s*(xxxl|xxl|xl|xxs|xs|s|m|l|\d{1,2})\b/i;
const SIZE_IN_ITEM = /\btaglia\s*(xxxl|xxl|xl|xxs|xs|s|m|l|\d{1,2})\b/i;

function itemSize(item: CatalogRow): string | null {
  const m = item.description.match(SIZE_IN_ITEM) ?? item.code.match(/[-_](xxxl|xxl|xl|xxs|xs|s|m|l)$/i);
  return m ? m[1].toLowerCase() : null;
}

export function scoreMatch(text: string, item: CatalogRow): number {
  const a = tokens(text);
  const b = tokens(`${item.code} ${item.description} ${item.keywords ?? ""}`);
  let hit = 0;
  for (const t of a) if (b.has(t)) hit += /\d/.test(t) ? 2 : 1;
  if (norm(text).includes(norm(item.code))) hit += 5;
  // Stessa famiglia, taglia diversa: "guanti nitrile tg L" non deve finire sulla M.
  const want = text.match(SIZE_IN_TEXT)?.[1]?.toLowerCase();
  const have = want ? itemSize(item) : null;
  if (want && have) hit += want === have ? 4 : -4;
  return hit;
}

export function bestMatches(text: string, catalog: CatalogRow[], n = 3): CatalogRow[] {
  return catalog
    .map((c) => ({ c, s: scoreMatch(text, c) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s)
    .slice(0, n)
    .map((x) => x.c);
}

/** Righe di intestazione, consegna e saluti: non sono righe d'ordine anche se contengono numeri. */
const NOT_A_LINE = /^(oggetto|subject|da|from|a|to|cc|data|date|inviato|sent|consegna|spedizione|resa|grazie|cordiali|saluti|distinti|buongiorno|buonasera|gentil)\b/i;

/** Riferimento del cliente: "Rif. nostro ordine 2026/1184", "Ordine n. 4512", "N. ordine A-77". Il valore deve contenere una cifra. */
export function findReference(text: string): string | null {
  const m = text.match(
    /\b(?:rif(?:erimento)?\.?(?:\s+(?:nostro|vostro|ns\.?|vs\.?))?(?:\s+ordine)?|ordine|n\.?\s?ordine)\s*(?:n\.?|nr\.?|n°|num\.?|#)?\s*[:.]?\s*([A-Z0-9][\w/-]*\d[\w/-]*)/i,
  );
  return m ? m[1].replace(/[.,;]+$/, "").slice(0, 30) : null;
}

/** Mittente da un'intestazione "Da: Nome <email>" incollata con l'email. */
export function findSender(text: string): { name: string | null; email: string | null } {
  const line = text.match(/^\s*(?:da|from)\s*:\s*(.+)$/im)?.[1] ?? "";
  const email = line.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] ?? null;
  const name = line.replace(/<[^>]*>/, "").replace(/[\w.+-]+@[\w-]+\.[\w.-]+/, "").replace(/["']/g, "").trim() || null;
  return { name, email };
}

/** Riga di consegna ("Consegna entro venerdì 13 in via…"), da mettere nel campo Consegna invece che tra le righe. */
export function findDelivery(text: string): string | null {
  const line = text
    .split(/\n+/)
    .map((l) => l.replace(/^[\s\-•*·]+/, "").trim())
    .find((l) => /^(consegna|spedizione|resa)\b/i.test(l));
  return line ? line.slice(0, 160) : null;
}

function simpleExtract(text: string, catalog: CatalogRow[]): OrderLine[] {
  return text
    .split(/\n+/)
    .map((l) => l.replace(/^[\s\-•*·]+/, "").trim())
    .filter((l) => /\d/.test(l) && l.length > 3 && l.length < 220)
    .filter((l) => !NOT_A_LINE.test(l))
    .filter((l) => !/^(rif|ordine n|n\. ?ordine|tel|cell|p\.? ?iva|c\.?f\.|cap|via |piazza|data)/i.test(l) || bestMatches(l, catalog, 1).length > 0)
    .filter((l) => bestMatches(l, catalog, 1).length > 0 || /\b(pz|pezzi|rotoli|cartoni|scatole|conf|kg|mt|metri|bobine|sacchi)\b/i.test(l))
    .slice(0, 60)
    .map((raw) => {
      const qty = Number((raw.match(/(\d+(?:[.,]\d+)?)/) ?? [])[1]?.replace(",", ".")) || null;
      const [first, ...rest] = bestMatches(raw, catalog);
      return {
        raw,
        code: first?.code ?? null,
        description: first?.description ?? null,
        qty,
        unit: first?.unit ?? null,
        confidence: first ? "media" : "bassa",
        reason: first ? "Abbinamento per parole simili: controlla." : "Nessun articolo simile nel catalogo.",
        alternatives: rest.map((r) => r.code),
        ai_code: first?.code ?? null,
      } satisfies OrderLine;
    });
}

/* ---------- Lettura con AI ---------- */

const SYSTEM = `Sei il motore di Inordine: leggi ordini B2B italiani (email, PDF, foto, CSV) e li trasformi in righe d'ordine abbinate al catalogo del distributore.

Regole:
- Riporta TUTTE le righe d'ordine del cliente, una per articolo richiesto, anche quelle che non trovano un articolo nel catalogo: in quel caso codice null, confidenza "bassa" e nel motivo scrivi che l'articolo non è a catalogo. Non saltare mai una riga.
- Abbina ogni riga a UN codice del catalogo fornito. Usa solo codici presenti nel catalogo, mai inventati. Se nessun articolo corrisponde, codice null.
- Se esiste un ALIAS del cliente per quella descrizione, usalo: è una correzione già fatta da una persona.
- "confidenza": "alta" se la descrizione identifica un solo articolo; "media" se ci sono più candidati plausibili; "bassa" se manca un dato essenziale (misura, taglia, tipo) o nessun articolo corrisponde.
- Se la confidenza non è alta, metti in "alternative" fino a 3 altri codici plausibili.
- Interpreta quantità e unità (es. "2 cartoni" di un articolo venduto a cartone = 2). Se l'unità dell'ordine è diversa da quella di catalogo, dillo nel "motivo".
- "motivo": una frase breve in italiano.
- Ignora firme, saluti, disclaimer e righe che non sono articoli.
- Date in formato AAAA-MM-GG quando ricavabili.
- Se il documento non è un ordine, is_order=false e righe vuote.
Rispondi SOLO con JSON:
{"is_order":true,"cliente":{"nome":null,"email":null},"riferimento":null,"consegna":null,"note":null,"righe":[{"testo_originale":"","quantita":0,"unita":"","codice":"","confidenza":"alta","motivo":"","alternative":[]}]}`;

type AiOut = {
  is_order: boolean;
  cliente?: { nome?: string | null; email?: string | null };
  riferimento?: string | null;
  consegna?: string | null;
  note?: string | null;
  righe?: {
    testo_originale: string;
    quantita: number | null;
    unita: string | null;
    codice: string | null;
    confidenza: OrderLine["confidence"];
    motivo: string;
    alternative?: string[];
  }[];
};

export type OrderInput = {
  text: string;
  file: UploadedFile | null;
  customerId: string | null;
  source: string;
  senderEmail?: string | null;
};

export type ProcessResult = { ok: true; order: Order; usedAi: boolean } | { ok: false; error: string; status: number };

/** Prepara il catalogo da mandare all'AI: tutto se è piccolo, altrimenti gli articoli più vicini al testo. */
function catalogForPrompt(catalog: CatalogRow[], text: string): CatalogRow[] {
  if (catalog.length <= 1200 || !text) return catalog.slice(0, 1200);
  const lines = text.split(/\n+/).filter((l) => /\d/.test(l));
  const picked = new Map<string, CatalogRow>();
  for (const l of lines) for (const c of bestMatches(l, catalog, 15)) picked.set(c.code, c);
  for (const c of catalog) {
    if (picked.size >= 1200) break;
    picked.set(c.code, c);
  }
  return [...picked.values()];
}

export async function processOrder(account: Account, input: OrderInput): Promise<ProcessResult> {
  const catalog = await select<CatalogRow>("io_catalog", { account_id: account.id }, { limit: 20000 });
  if (catalog.length === 0) return { ok: false, error: "Prima carica il catalogo: serve per abbinare i codici.", status: 409 };

  const customers = await select<Customer>("io_customers", { account_id: account.id });
  let customer = customers.find((c) => c.id === input.customerId) ?? null;
  if (!customer && input.senderEmail) customer = customers.find((c) => c.email?.toLowerCase() === input.senderEmail?.toLowerCase()) ?? null;

  const aliases = await select<Alias>("io_aliases", { account_id: account.id }, { limit: 5000 });
  const relevantAliases = aliases.filter((a) => !a.customer_id || a.customer_id === customer?.id).slice(0, 400);

  const byCode = new Map(catalog.map((c) => [c.code, c]));
  const ai = anthropic();
  let out: AiOut;
  let usedAi = false;

  if (ai) {
    const content: Anthropic.ContentBlockParam[] = [];
    if (input.file) {
      const block = fileToBlock(input.file);
      if (!block) return { ok: false, error: "Formato non supportato: usa PDF, foto (JPG, PNG, WEBP), CSV o TXT.", status: 415 };
      content.push(block);
    }
    const cat = catalogForPrompt(catalog, input.text);
    content.push({
      type: "text",
      text: [
        `CATALOGO (codice | descrizione | unità | confezione):\n${cat.map((c) => `${c.code} | ${c.description} | ${c.unit ?? ""} | ${c.pack ?? ""}`).join("\n")}`,
        relevantAliases.length
          ? `ALIAS GIÀ CONFERMATI${customer ? ` (cliente ${customer.name})` : ""}:\n${relevantAliases.map((a) => `"${a.phrase}" => ${a.code}`).join("\n")}`
          : "",
        customer ? `CLIENTE SELEZIONATO: ${customer.name}` : "",
        input.senderEmail ? `MITTENTE EMAIL: ${input.senderEmail}` : "",
        `ORDINE DA ELABORARE:\n${input.text || "(vedi il documento allegato)"}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
    });
    try {
      const msg = await ai.messages.create({ model: FAST_MODEL, max_tokens: 4000, system: SYSTEM, messages: [{ role: "user", content }] }, { timeout: 55_000 });
      out = parseJson<AiOut>(textOf(msg));
      usedAi = true;
    } catch (err) {
      console.error("[ordini] AI non riuscita", err);
      if (!input.text) return { ok: false, error: "La lettura del file non è riuscita. Riprova tra poco.", status: 502 };
      out = { is_order: true, righe: [] };
    }
  } else {
    if (!input.text) return { ok: false, error: "Senza AI configurata si possono leggere solo testi incollati.", status: 503 };
    out = { is_order: true, righe: [] };
  }

  let lines: OrderLine[] = (out.righe ?? []).map((r) => {
    const alias = relevantAliases.find((a) => norm(a.phrase) === norm(r.testo_originale || ""));
    const code = alias?.code && byCode.has(alias.code) ? alias.code : r.codice && byCode.has(r.codice) ? r.codice : null;
    const item = code ? byCode.get(code)! : null;
    return {
      raw: r.testo_originale || "",
      code,
      description: item?.description ?? null,
      qty: typeof r.quantita === "number" ? r.quantita : null,
      unit: r.unita || item?.unit || null,
      confidence: alias ? "alta" : code ? r.confidenza : "bassa",
      reason: alias ? "Già corretto in passato per questo cliente." : r.motivo || "",
      alternatives: (r.alternative ?? []).filter((a) => byCode.has(a) && a !== code).slice(0, 3),
      ai_code: code,
    };
  });

  if (!usedAi || (lines.length === 0 && input.text)) {
    lines = simpleExtract(input.text, catalog);
    // Senza AI ricaviamo dal testo anche riferimento, consegna e mittente, così il modulo a destra non resta vuoto.
    if (!out.riferimento) out.riferimento = findReference(input.text);
    if (!out.consegna) out.consegna = findDelivery(input.text);
    // Del mittente usiamo solo l'email, per riconoscere un cliente già salvato: il nome in "Da:" è spesso
    // una persona o un ufficio ("Ufficio acquisti"), non la ragione sociale da salvare come nuovo cliente.
    if (!out.cliente?.email) {
      const sender = findSender(input.text);
      if (sender.email) out.cliente = { nome: out.cliente?.nome ?? null, email: sender.email };
    }
  }
  if (usedAi && out.is_order === false && lines.length === 0) {
    return { ok: false, error: "Non sembra un ordine: non abbiamo trovato righe con articoli e quantità.", status: 422 };
  }
  if (lines.length === 0) return { ok: false, error: "Non abbiamo trovato righe d'ordine. Controlla il testo o il file.", status: 422 };

  // Cliente: quello scelto, oppure trovato per nome o email, oppure creato.
  const name = out.cliente?.nome?.trim();
  const email = (out.cliente?.email || input.senderEmail || "").trim() || null;
  if (!customer && (name || email)) {
    customer =
      customers.find((c) => (email && c.email?.toLowerCase() === email.toLowerCase()) || (name && norm(c.name) === norm(name))) ?? null;
    if (!customer && name) {
      [customer] = await insert<Customer>("io_customers", { account_id: account.id, name, email });
    }
  }

  const [order] = await insert<Order>("io_orders", {
    account_id: account.id,
    customer_id: customer?.id ?? null,
    customer_name: customer?.name ?? name ?? null,
    source: input.source,
    reference: out.riferimento ?? null,
    delivery: out.consegna ?? null,
    notes: out.note ?? null,
    raw_excerpt: (input.text || `File: ${input.file?.name ?? ""}`).slice(0, 4000),
    status: "da_verificare",
    lines,
    corrections: 0,
  });
  return { ok: true, order, usedAi };
}

/* ---------- Export ---------- */

function csvCell(v: unknown) {
  const s = v === null || v === undefined ? "" : String(v);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function ordersToCsv(orders: Order[]): string {
  const head = ["Data", "Cliente", "Riferimento", "Consegna", "Codice", "Descrizione", "Quantità", "Unità", "Note"];
  const rows = orders.flatMap((o) =>
    o.lines
      .filter((l) => l.code)
      .map((l) => [
        o.created_at.slice(0, 10),
        o.customer_name ?? "",
        o.reference ?? "",
        o.delivery ?? "",
        l.code,
        l.description ?? "",
        String(l.qty ?? "").replace(".", ","),
        l.unit ?? "",
        o.notes ?? "",
      ]),
  );
  return "﻿" + [head, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
}

function xml(s: unknown) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** XML nel formato di importazione documenti di Danea Easyfatt (ordine cliente). Verifica il primo import. */
export function ordersToEasyfatt(orders: Order[], company: string): string {
  const docs = orders
    .map(
      (o) => `    <Document>
      <DocumentType>C</DocumentType>
      <Date>${o.created_at.slice(0, 10)}</Date>
      <CustomerName>${xml(o.customer_name)}</CustomerName>
      <CustomerReference>${xml(o.reference)}</CustomerReference>
      <DeliveryDate>${xml(o.delivery && /^\d{4}-\d{2}-\d{2}$/.test(o.delivery) ? o.delivery : "")}</DeliveryDate>
      <InternalComment>${xml(o.notes)}</InternalComment>
      <Rows>
${o.lines
  .filter((l) => l.code)
  .map(
    (l) => `        <Row>
          <Code>${xml(l.code)}</Code>
          <Description>${xml(l.description)}</Description>
          <Qty>${l.qty ?? 0}</Qty>
          <Um>${xml(l.unit)}</Um>
        </Row>`,
  )
  .join("\n")}
      </Rows>
    </Document>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<EasyfattDocuments AppVersion="2" Creator="Inordine" CreatorUrl="https://inordine.vercel.app">
  <Company><Name>${xml(company)}</Name></Company>
  <Documents>
${docs}
  </Documents>
</EasyfattDocuments>
`;
}

/* ---------- Catalogo da CSV ---------- */

export function parseCatalogCsv(text: string): { rows: Omit<CatalogRow, "id">[]; skipped: number } {
  const clean = text.replace(/^﻿/, "").trim();
  if (!clean) return { rows: [], skipped: 0 };
  const lines = clean.split(/\r?\n/);
  const first = lines[0];
  const delim = [";", "\t", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const split = (l: string) => {
    const out: string[] = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i];
      if (ch === '"') {
        if (q && l[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = !q;
      } else if (ch === delim && !q) {
        out.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const header = split(first).map((h) => norm(h));
  const find = (...names: string[]) => header.findIndex((h) => names.some((n) => h.includes(n)));
  let ci = find("codice", "code", "articolo", "sku", "cod");
  let di = find("descrizione", "description", "desc", "nome");
  const ui = find("unita", "um", "u.m", "unit");
  const pi = find("confezione", "conf", "pack", "imballo");
  const ki = find("sinonimi", "keyword", "parole", "alias");
  let start = 1;
  if (ci === -1 || di === -1) {
    ci = 0;
    di = 1;
    start = 0;
  }
  const rows: Omit<CatalogRow, "id">[] = [];
  let skipped = 0;
  const seen = new Set<string>();
  for (const l of lines.slice(start)) {
    if (!l.trim()) continue;
    const c = split(l);
    const code = (c[ci] ?? "").slice(0, 60);
    const description = (c[di] ?? "").slice(0, 300);
    if (!code || !description || seen.has(code)) {
      skipped++;
      continue;
    }
    seen.add(code);
    rows.push({
      code,
      description,
      unit: ui >= 0 ? c[ui]?.slice(0, 30) || null : null,
      pack: pi >= 0 ? c[pi]?.slice(0, 60) || null : null,
      keywords: ki >= 0 ? c[ki]?.slice(0, 300) || null : null,
    });
  }
  return { rows, skipped };
}
