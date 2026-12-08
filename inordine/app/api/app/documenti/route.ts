import { randomUUID } from "node:crypto";
import { apiSubscriber } from "@/lib/account";
import { KINDS, normCode, parseDate, type DocKind, type DocRow } from "@/lib/certificati";
import { get, insert, remove, select, update } from "@/lib/db";
import { saveFile } from "@/lib/files";

const MAX_BYTES = 3_500_000;
const KIND_KEYS = new Set(KINDS.map((k) => k.key));

type Body = {
  file?: { name?: string; type?: string; data?: string };
  code?: string | null;
  kind?: string;
  supplier_id?: string | null;
  valid_until?: string | null;
};

const cleanKind = (k: unknown): DocKind => (KIND_KEYS.has(k as DocKind) ? (k as DocKind) : "altro");
const cleanCode = (c: unknown) => (typeof c === "string" && c.trim() ? c.trim().slice(0, 60) : null);
const cleanDate = (d: unknown) => (typeof d === "string" ? parseDate(d) : null);

/**
 * Carica un documento. Se esiste già un documento dello stesso tipo per lo stesso codice e fornitore, il nuovo
 * lo sostituisce (nuova revisione): il vecchio resta in archivio, ma chi l'aveva ricevuto si vede segnato da aggiornare.
 */
export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const b = (await req.json().catch(() => ({}))) as Body;
  const name = String(b.file?.name ?? "").trim().slice(0, 200);
  const data = String(b.file?.data ?? "");
  if (!name || !data) return Response.json({ error: "Manca il file." }, { status: 400 });
  const size = Math.floor((data.length * 3) / 4);
  if (size > MAX_BYTES) return Response.json({ error: "File troppo grande: massimo 3,5 MB." }, { status: 413 });
  const mime = String(b.file?.type || "application/octet-stream").slice(0, 100);
  const safe = name.replace(/[^\w.\- ]+/g, "_").slice(-120);
  const key = await saveFile(`${account.id}/${randomUUID()}-${safe}`, data, mime);
  if (!key) return Response.json({ error: "Archivio dei file non disponibile. Riprova tra poco." }, { status: 503 });

  const code = cleanCode(b.code);
  const kind = cleanKind(b.kind);
  const supplierId = typeof b.supplier_id === "string" && b.supplier_id ? b.supplier_id : null;
  const [doc] = await insert<DocRow>("io_documents", {
    account_id: account.id,
    supplier_id: supplierId,
    code,
    kind,
    name,
    storage_path: key,
    mime,
    size,
    valid_until: cleanDate(b.valid_until),
    replaced_by: null,
  });

  let replaced = 0;
  if (kind !== "altro") {
    const same = (await select<DocRow>("io_documents", { account_id: account.id, kind })).filter(
      (d) => d.id !== doc.id && !d.replaced_by && normCode(d.code) === normCode(code) && (d.supplier_id ?? null) === supplierId,
    );
    for (const d of same) await update("io_documents", { id: d.id, account_id: account.id }, { replaced_by: doc.id });
    replaced = same.length;
  }
  return Response.json({ ok: true, id: doc.id, replaced });
}

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as Body & { id?: string };
  if (!b.id) return Response.json({ error: "Manca il documento." }, { status: 400 });
  const doc = await get<DocRow>("io_documents", { id: b.id, account_id: auth.account.id });
  if (!doc) return Response.json({ error: "Documento non trovato." }, { status: 404 });
  const patch: Record<string, unknown> = {};
  if (b.code !== undefined) patch.code = cleanCode(b.code);
  if (b.kind !== undefined) patch.kind = cleanKind(b.kind);
  if (b.supplier_id !== undefined) patch.supplier_id = b.supplier_id || null;
  if (b.valid_until !== undefined) patch.valid_until = cleanDate(b.valid_until);
  await update("io_documents", { id: b.id, account_id: auth.account.id }, patch);
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Manca il documento." }, { status: 400 });
  // Se era la revisione in uso, torna valida quella che sostituiva.
  await update("io_documents", { account_id: auth.account.id, replaced_by: id }, { replaced_by: null });
  await remove("io_documents", { id, account_id: auth.account.id });
  return Response.json({ ok: true });
}
