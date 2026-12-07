import { randomUUID } from "node:crypto";
import { apiSubscriber, checkLimit, recordUsage } from "@/lib/account";
import { MAX_FILE_BYTES, type UploadedFile } from "@/lib/ai";
import { appConfig } from "@/lib/app-config";
import { count, get, insert, select, update } from "@/lib/db";
import {
  analyzeSheet,
  checklistFromAnalysis,
  mergeChecklist,
  normalize,
  roleFor,
  type Article,
  type Supplier,
} from "@/lib/fascicolo";
import { saveFile } from "@/lib/files";

export const maxDuration = 60;

type Body = {
  text?: string;
  file?: UploadedFile | null;
  articleId?: string | null;
  flags?: { own_brand?: boolean; food_contact?: boolean; reusable?: boolean };
};

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const body = (await req.json().catch(() => ({}))) as Body;
  const text = String(body.text ?? "").trim().slice(0, 20000);
  const file = body.file ?? null;
  if (!text && !file) return Response.json({ error: "Carica la scheda o incollane il testo." }, { status: 400 });
  if (file && Buffer.byteLength(file.data || "", "base64") > MAX_FILE_BYTES) {
    return Response.json({ error: "File troppo grande: massimo 3,5 MB." }, { status: 413 });
  }

  const plan = appConfig.plans.find((p) => p.id === account.plan);
  const limit = await checkLimit(account, "analyses");
  if (!limit.ok) return Response.json({ error: `Hai usato le ${limit.limit} analisi del mese. Puoi passare al piano superiore da Impostazioni.` }, { status: 429 });

  let article = body.articleId ? await get<Article>("dc_articles", { id: body.articleId, account_id: account.id }) : null;
  if (!article) {
    const n = await count("dc_articles", { account_id: account.id });
    if (plan && n >= plan.caps.articles) {
      return Response.json({ error: `Il piano ${plan.name} arriva a ${plan.caps.articles} articoli. Passa al piano superiore per aggiungerne altri.` }, { status: 409 });
    }
  }
  const flags = {
    own_brand: body.flags?.own_brand ?? article?.own_brand ?? false,
    food_contact: body.flags?.food_contact ?? article?.food_contact ?? false,
    reusable: body.flags?.reusable ?? article?.reusable ?? false,
  };

  const res = await analyzeSheet({ text, file, flags, known: article ? { name: article.name, code: article.code } : undefined });
  if (!res.ok) return Response.json({ error: res.error }, { status: res.status });
  const a = res.data;
  const docName = file?.name ?? `Testo incollato ${new Date().toLocaleDateString("it-IT")}`;

  // Fornitore: trovato per nome o creato.
  let supplierId = article?.supplier_id ?? null;
  if (!supplierId && a.article.supplier) {
    const suppliers = await select<Supplier>("dc_suppliers", { account_id: account.id });
    const found = suppliers.find((s) => s.name.toLowerCase().trim() === a.article.supplier!.toLowerCase().trim());
    supplierId = found?.id ?? (await insert<Supplier>("dc_suppliers", { account_id: account.id, name: a.article.supplier.slice(0, 120) }))[0].id;
  }

  // Con o senza AI: senza, le voci citate nel testo arrivano "da verificare" (lettura di riserva in lib/fascicolo.ts).
  const fresh = checklistFromAnalysis(a, docName);
  const merged = article ? mergeChecklist(article.checklist, fresh) : fresh;
  const norm = normalize({ checklist: merged, ...flags });
  const patch = {
    account_id: account.id,
    name: article?.name ?? (a.article.name || "Nuovo articolo").slice(0, 200),
    code: article?.code ?? (a.article.code || `ART-${Date.now().toString(36).toUpperCase()}`).slice(0, 60),
    supplier_id: supplierId,
    role: roleFor(flags.own_brand, article?.role ?? "da_capire"),
    ...flags,
    components: a.components.length ? a.components : article?.components ?? [],
    checklist: norm.checklist,
    completeness: norm.completeness,
    summary: a.summary,
    updated_at: new Date().toISOString(),
  };
  if (article) [article] = await update<Article>("dc_articles", { id: article.id, account_id: account.id }, patch);
  else [article] = await insert<Article>("dc_articles", patch);

  let storagePath: string | null = null;
  if (file) storagePath = await saveFile(`${account.id}/${article.id}/${randomUUID()}-${file.name.replace(/[^\w.-]+/g, "_")}`, file.data, file.type);
  await insert("dc_documents", {
    account_id: account.id,
    article_id: article.id,
    name: docName.slice(0, 200),
    kind: a.docKind,
    doc_date: a.docDate,
    storage_path: storagePath,
    mime: file?.type ?? "text/plain",
    size: file ? Buffer.byteLength(file.data, "base64") : text.length,
  });

  // Bozza di richiesta al fornitore, se mancano dati.
  if (res.usedAi && a.email?.body && a.missing.length) {
    await insert("dc_requests", {
      account_id: account.id,
      supplier_id: supplierId,
      article_ids: [article.id],
      subject: a.email.subject.slice(0, 200),
      body: a.email.body.slice(0, 6000),
      status: "bozza",
    });
  }
  await recordUsage(account.id, "analyses");
  return Response.json({ id: article.id, usedAi: res.usedAi });
}
