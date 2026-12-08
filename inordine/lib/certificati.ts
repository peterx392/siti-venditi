import type { Customer, Order } from "./orders";

/**
 * Certificati ai clienti.
 * Dallo storico ordini confermati di un cliente prende i prodotti venduti; per ogni prodotto trova il fornitore
 * nella tabella degli acquisti (l'ultimo acquisto prima della vendita: è quasi sempre lo stock che è partito);
 * poi abbina i documenti di quel prodotto e di quel fornitore e prepara il testo della mail.
 * Nessun invio automatico: la mail si apre nel programma di posta di chi lavora, che la controlla e la manda.
 */

/* ---------- Tipi ---------- */

export type Supplier = { id: string; name: string; email: string | null; created_at: string };

export type Purchase = {
  id: string;
  created_at: string;
  supplier_id: string | null;
  code: string;
  description: string | null;
  purchase_date: string | null;
  doc_ref: string | null;
  lot: string | null;
};

export type DocKind = "scheda_tecnica" | "scheda_sicurezza" | "dichiarazione" | "certificato" | "altro";

export type DocRow = {
  id: string;
  created_at: string;
  supplier_id: string | null;
  code: string | null;
  kind: DocKind;
  name: string;
  storage_path: string | null;
  mime: string | null;
  size: number | null;
  valid_until: string | null;
  replaced_by: string | null;
};

export type DispatchItem = { code: string; description: string | null; supplier: string | null; document_ids: string[] };

export type Dispatch = {
  id: string;
  created_at: string;
  customer_id: string | null;
  token: string;
  items: DispatchItem[];
  document_ids: string[];
  subject: string | null;
  body: string | null;
  show_supplier: boolean;
  status: "preparato" | "inviato";
  sent_at: string | null;
  expires_at: string | null;
  revoked: boolean;
};

export const KINDS: { key: DocKind; label: string; hint: string }[] = [
  { key: "scheda_tecnica", label: "Scheda tecnica", hint: "Caratteristiche e prestazioni del prodotto" },
  { key: "scheda_sicurezza", label: "Scheda di sicurezza", hint: "SDS per sostanze e miscele pericolose (REACH art. 31)" },
  { key: "dichiarazione", label: "Dichiarazione di conformità", hint: "CE/UE, DoP, MOCA per il contatto con alimenti" },
  { key: "certificato", label: "Certificato", hint: "ISO, FSC/PEFC, prove di laboratorio, analisi" },
  { key: "altro", label: "Altro", hint: "Istruzioni, manuali, schede di posa" },
];

export const KIND_LABEL = Object.fromEntries(KINDS.map((k) => [k.key, k.label])) as Record<DocKind, string>;

/** Validità di un link mandato al cliente. */
export const LINK_DAYS = 180;
/** Finestra di REACH art. 31(9): la SDS aggiornata va data a chi ha ricevuto il prodotto nei 12 mesi precedenti. */
export const UPDATE_WINDOW_DAYS = 365;

/* ---------- Normalizzazione ---------- */

export const normCode = (s: string | null | undefined) => (s ?? "").trim().toUpperCase().replace(/\s+/g, "");

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Date dei gestionali italiani: 31/12/2025, 31-12-25, 31.12.2025, 2025-12-31, anche con l'ora. */
export function parseDate(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return iso(Number(m[1]), Number(m[2]), Number(m[3]));
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m) {
    const y = Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3]);
    return iso(y, Number(m[2]), Number(m[1]));
  }
  // Numero seriale di Excel (giorni dal 30/12/1899), capita con i file salvati in CSV senza formato data.
  if (/^\d{5}$/.test(s)) {
    const d = new Date(Date.UTC(1899, 11, 30) + Number(s) * 864e5);
    return d.toISOString().slice(0, 10);
  }
  return null;
}

function iso(y: number, mo: number, d: number): string | null {
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 1990 || y > 2100) return null;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export const itDate = (s: string | null | undefined) =>
  s ? new Date(s.length === 10 ? `${s}T12:00:00Z` : s).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" }) : "—";

/* ---------- Import degli acquisti ---------- */

export type PurchaseInput = {
  code: string;
  description: string | null;
  supplier: string;
  supplier_email: string | null;
  purchase_date: string | null;
  doc_ref: string | null;
  lot: string | null;
};

function csvSplitter(first: string) {
  const delim = [";", "\t", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  return (l: string) => {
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
}

/**
 * Righe di acquisto da un CSV del gestionale ("acquisti per articolo", "righe documenti di acquisto", "carichi di magazzino").
 * Servono codice articolo e fornitore; data, descrizione, numero documento, lotto ed email del fornitore sono facoltativi.
 */
export function parsePurchasesCsv(text: string): { rows: PurchaseInput[]; skipped: number; headerFound: boolean } {
  const clean = text.replace(/^﻿/, "").trim();
  if (!clean) return { rows: [], skipped: 0, headerFound: false };
  const lines = clean.split(/\r?\n/);
  const split = csvSplitter(lines[0]);
  const header = split(lines[0]).map(plain);
  const find = (want: string[], avoid: string[] = []) =>
    header.findIndex((h) => want.some((w) => h.includes(w)) && !avoid.some((a) => h.includes(a)));

  let ci = find(["codice articolo", "cod articolo", "cod art", "articolo", "codice", "sku", "code", "cod"], ["fornitore", "forn", "supplier", "cliente"]);
  let si = find(["ragione sociale", "fornitore", "supplier", "vendor", "produttore", "intestatario"], ["cod", "email", "mail"]);
  if (si === -1) si = find(["fornitore", "supplier"], ["email", "mail"]);
  const di = find(["descrizione", "description", "desc"]);
  const ti = find(["data", "date"], ["scad"]);
  const ri = find(["documento", "fattura", "ddt", "numero doc", "n doc", "num doc", "riferimento", "rif"], ["data"]);
  const li = find(["lotto", "lot", "batch"]);
  const ei = find(["email", "e mail", "mail", "pec"]);
  let start = 1;
  const headerFound = ci !== -1 && si !== -1;
  if (!headerFound) {
    // Senza intestazione: codice; fornitore; data (l'ordine più comune negli export).
    ci = 0;
    si = 1;
    start = 0;
  }
  const rows: PurchaseInput[] = [];
  let skipped = 0;
  for (const l of lines.slice(start)) {
    if (!l.trim()) continue;
    const c = split(l);
    const code = (c[ci] ?? "").trim().slice(0, 60);
    const supplier = (c[si] ?? "").trim().slice(0, 160);
    if (!code || !supplier) {
      skipped++;
      continue;
    }
    const email = ei >= 0 ? (c[ei] ?? "").trim().slice(0, 200) : "";
    rows.push({
      code,
      supplier,
      description: di >= 0 ? c[di]?.trim().slice(0, 300) || null : null,
      purchase_date: parseDate(!headerFound ? c[2] : ti >= 0 ? c[ti] : null),
      doc_ref: ri >= 0 ? c[ri]?.trim().slice(0, 60) || null : null,
      lot: li >= 0 ? c[li]?.trim().slice(0, 60) || null : null,
      supplier_email: /\S+@\S+\.\S+/.test(email) ? email : null,
    });
  }
  return { rows, skipped, headerFound };
}

/** Stesso fornitore scritto in modi diversi ("Rossi S.r.l." e "ROSSI SRL"): chiave di confronto. */
export const supplierKey = (name: string) =>
  plain(name)
    .replace(/\b(s ?r ?l ?s?|s ?p ?a|s ?n ?c|s ?a ?s|spa|srl|srls|snc|sas|gmbh|ltd|inc|co|societa|unipersonale)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

/* ---------- Riconoscimento dei file caricati ---------- */

export function guessKind(fileName: string): DocKind {
  const n = ` ${plain(fileName)} `;
  if (/ (sds|msds|fds|sicurezza|safety|sdb) /.test(n) || n.includes("scheda di sicurezza") || n.includes("schede sicurezza")) return "scheda_sicurezza";
  if (/ (doc|dop|dichiarazione|dichiaraz|declaration|conformita|conformity|moca|ce|ue) /.test(n)) return "dichiarazione";
  if (/ (cert|certificato|certificate|iso|fsc|pefc|rapporto|report|test|prova|prove|analisi|collaudo) /.test(n)) return "certificato";
  if (/ (tds|st|tecnica|tecnico|technical|datasheet|data sheet|specifiche|specification) /.test(n) || n.includes("scheda tecnica")) return "scheda_tecnica";
  return "altro";
}

/** Codice articolo scritto nel nome del file: vince il più lungo tra quelli noti, per non confondere "NST-48" con "NST-4850". */
export function guessCode(fileName: string, codes: string[]): string | null {
  const compact = normCode(fileName).replace(/[^A-Z0-9]/g, "");
  const spaced = ` ${fileName.toUpperCase().replace(/[^A-Z0-9]+/g, " ")} `;
  let best: string | null = null;
  for (const c of codes) {
    const k = normCode(c);
    if (k.length < 3) continue;
    const kc = k.replace(/[^A-Z0-9]/g, "");
    const hit = spaced.includes(` ${k.replace(/[^A-Z0-9]+/g, " ")} `) || (kc.length >= 5 && compact.includes(kc));
    if (hit && (!best || k.length > best.length)) best = c;
  }
  return best;
}

/* ---------- Stato dei documenti ---------- */

export type DocState = "valido" | "in_scadenza" | "scaduto";

export function docState(d: Pick<DocRow, "valid_until">, today = new Date()): DocState {
  if (!d.valid_until) return "valido";
  const t = today.toISOString().slice(0, 10);
  if (d.valid_until < t) return "scaduto";
  const soon = new Date(today.getTime() + 30 * 864e5).toISOString().slice(0, 10);
  return d.valid_until <= soon ? "in_scadenza" : "valido";
}

export const STATE_LABEL: Record<DocState, string> = { valido: "Valido", in_scadenza: "Scade a breve", scaduto: "Scaduto" };
export const STATE_BADGE: Record<DocState, string> = { valido: "badge-ok", in_scadenza: "badge-warn", scaduto: "badge-err" };

/* ---------- Venduto, fornitore, documenti ---------- */

export type SoldItem = { code: string; key: string; description: string | null; qty: number; orders: number; first: string; last: string; dates: string[] };

const saleDate = (o: Order) => (o.confirmed_at ?? o.created_at).slice(0, 10);

/** Ordini del cliente: per id, o per nome quando l'ordine è stato confermato prima di collegarlo al cliente. */
export function ordersOf(customer: Pick<Customer, "id" | "name">, orders: Order[]): Order[] {
  const name = customer.name.trim().toLowerCase();
  return orders.filter(
    (o) =>
      (o.status === "confermato" || o.status === "esportato") &&
      (o.customer_id === customer.id || (!o.customer_id && (o.customer_name ?? "").trim().toLowerCase() === name)),
  );
}

export function soldItems(orders: Order[], sinceIso?: string): SoldItem[] {
  const map = new Map<string, SoldItem>();
  for (const o of orders) {
    const d = saleDate(o);
    if (sinceIso && d < sinceIso) continue;
    const seen = new Set<string>();
    for (const l of o.lines) {
      if (!l.code) continue;
      const key = normCode(l.code);
      const row = map.get(key) ?? { code: l.code, key, description: l.description, qty: 0, orders: 0, first: d, last: d, dates: [] };
      row.qty += l.qty ?? 0;
      if (!seen.has(key)) {
        row.orders += 1;
        row.dates.push(d);
        seen.add(key);
      }
      if (d < row.first) row.first = d;
      if (d > row.last) row.last = d;
      if (!row.description && l.description) row.description = l.description;
      map.set(key, row);
    }
  }
  return [...map.values()].sort((a, b) => (a.last < b.last ? 1 : -1));
}

/**
 * Da chi è arrivato il prodotto venduto il giorno `sold`: l'ultimo acquisto fatto entro quella data.
 * Se non ci sono acquisti precedenti (storico acquisti più corto di quello vendite) prende il primo successivo.
 */
export function pickPurchase(key: string, sold: string, purchases: Purchase[]): Purchase | null {
  const list = purchases.filter((p) => normCode(p.code) === key);
  if (!list.length) return null;
  const dated = list.filter((p) => p.purchase_date).sort((a, b) => ((a.purchase_date as string) < (b.purchase_date as string) ? 1 : -1));
  const before = dated.find((p) => (p.purchase_date as string) <= sold);
  if (before) return before;
  if (dated.length) return dated[dated.length - 1];
  return list[0];
}

/** Documenti utili per un prodotto: quelli del codice (dello stesso fornitore o senza fornitore) e quelli generali del fornitore. */
export function docsFor(key: string, supplierId: string | null, docs: DocRow[]): { own: DocRow[]; general: DocRow[] } {
  const live = docs.filter((d) => !d.replaced_by);
  const own = live.filter((d) => d.code && normCode(d.code) === key && (!supplierId || !d.supplier_id || d.supplier_id === supplierId));
  const general = supplierId ? live.filter((d) => !d.code && d.supplier_id === supplierId) : [];
  return { own, general };
}

export type Line = {
  key: string;
  code: string;
  description: string | null;
  qty: number;
  orders: number;
  first: string;
  last: string;
  supplier: Supplier | null;
  others: Supplier[];
  purchase: Purchase | null;
  own: DocRow[];
  general: DocRow[];
  status: "pronto" | "scaduto" | "manca";
  /** Documenti validi mai mandati a questo cliente: sono la "novità" da mandare. */
  pending: string[];
};

export function customerLines(args: {
  orders: Order[];
  purchases: Purchase[];
  suppliers: Supplier[];
  docs: DocRow[];
  sentDocIds: Set<string>;
  sinceIso?: string;
  overrides?: Record<string, string>;
}): Line[] {
  const byId = new Map(args.suppliers.map((s) => [s.id, s]));
  return soldItems(args.orders, args.sinceIso).map((it) => {
    const purchase = pickPurchase(it.key, it.last, args.purchases);
    const forced = args.overrides?.[it.key];
    const supplierId = forced ?? purchase?.supplier_id ?? null;
    const supplier = supplierId ? (byId.get(supplierId) ?? null) : null;
    const others = [...new Set(args.purchases.filter((p) => normCode(p.code) === it.key && p.supplier_id && p.supplier_id !== supplierId).map((p) => p.supplier_id as string))]
      .map((id) => byId.get(id))
      .filter((s): s is Supplier => !!s);
    const { own, general } = docsFor(it.key, supplierId, args.docs);
    const valid = own.filter((d) => docState(d) !== "scaduto");
    const status: Line["status"] = valid.length ? "pronto" : own.length ? "scaduto" : "manca";
    const pending = [...valid, ...general.filter((d) => docState(d) !== "scaduto")].filter((d) => !args.sentDocIds.has(d.id)).map((d) => d.id);
    return { ...it, supplier, others, purchase, own, general, status, pending };
  });
}

/* ---------- Testi ---------- */

export function mailto(to: string | null, subject: string, body: string) {
  const addr = (to ?? "").replace(/[^\w.+@-]/g, "");
  return `mailto:${addr}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function customerEmail(args: {
  company: string | null;
  customer: string;
  lines: (Pick<Line, "code" | "description" | "supplier" | "own" | "general"> & { waiting?: boolean })[];
  link: string | null;
  expires: string | null;
  showSupplier: boolean;
  missing: number;
  update: boolean;
}) {
  const { lines } = args;
  const subject = args.update
    ? `Documentazione aggiornata dei prodotti forniti · ${args.customer}`
    : `Documentazione dei prodotti forniti · ${args.customer}`;
  const items = lines
    .map((l) => {
      const kinds = [...new Set([...l.own, ...l.general].map((d) => KIND_LABEL[d.kind]))].join(", ");
      const who = args.showSupplier && l.supplier ? ` (produttore: ${l.supplier.name})` : "";
      const later = l.waiting ? " (la documentazione specifica del prodotto arriverà a breve)" : "";
      return `• ${l.code}${l.description ? ` · ${l.description}` : ""}${who}${kinds ? `: ${kinds}` : ""}${later}`;
    })
    .join("\n");
  const body = [
    "Buongiorno,",
    "",
    args.update
      ? "le inviamo la documentazione aggiornata dei prodotti che le abbiamo fornito."
      : `le inviamo la documentazione dei ${lines.length === 1 ? "prodotto che le abbiamo fornito" : `${lines.length} prodotti che le abbiamo fornito`}.`,
    "",
    ...(args.link
      ? [`Può vedere e scaricare tutti i documenti da questo link${args.expires ? ` (attivo fino al ${itDate(args.expires)})` : ""}:`, args.link, ""]
      : ["Trova i documenti in allegato.", ""]),
    items,
    "",
    ...(args.missing
      ? [`Per ${args.missing === 1 ? "un altro prodotto" : `altri ${args.missing} prodotti`} stiamo aspettando la documentazione dal produttore: gliela manderemo appena arriva.`, ""]
      : []),
    "Restiamo a disposizione per qualsiasi chiarimento.",
    "",
    "Cordiali saluti,",
    args.company ?? "",
  ]
    .join("\n")
    .trim();
  return { subject, body };
}

export function supplierRequest(args: { company: string | null; supplier: string; items: { code: string; description: string | null; expired?: boolean }[] }) {
  const subject = `Richiesta documentazione prodotti${args.company ? ` · ${args.company}` : ""}`;
  const body = [
    "Buongiorno,",
    "",
    `per rispondere ai nostri clienti ci servono i documenti aggiornati di ${args.items.length === 1 ? "questo articolo che acquistiamo" : "questi articoli che acquistiamo"} da voi:`,
    "",
    ...args.items.map((i) => `• ${i.code}${i.description ? ` · ${i.description}` : ""}${i.expired ? " (la versione che abbiamo è scaduta)" : ""}`),
    "",
    "In particolare: scheda tecnica, scheda di sicurezza (se il prodotto è una sostanza o miscela pericolosa) e dichiarazione di conformità o certificati applicabili.",
    "Potete rispondere a questa mail con i PDF in allegato.",
    "",
    "Grazie, cordiali saluti,",
    args.company ?? "",
  ]
    .join("\n")
    .trim();
  return { subject, body };
}

/** Nome del file dentro lo ZIP: codice, tipo e nome originale, senza caratteri che Windows rifiuta. */
export function zipName(d: Pick<DocRow, "code" | "kind" | "name">) {
  const base = `${d.code ? `${d.code} - ` : ""}${KIND_LABEL[d.kind]} - ${d.name}`;
  return base.replace(/[\\/:*?"<>|]+/g, "_").slice(0, 180);
}
