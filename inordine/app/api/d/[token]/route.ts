import type { Dispatch, DocRow } from "@/lib/certificati";
import { dbReady, get } from "@/lib/db";
import { fileResponse } from "@/lib/files";

/** Download pubblico di un documento, solo se fa parte di un invio con link attivo (non revocato, non scaduto). */
export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }) {
  if (!dbReady()) return new Response("Non disponibile", { status: 404 });
  const { token } = await ctx.params;
  const id = new URL(req.url).searchParams.get("doc");
  const d = await get<Dispatch & { account_id: string }>("io_dispatches", { token });
  if (!d || !id || d.revoked || (d.expires_at && d.expires_at < new Date().toISOString()) || !d.document_ids.includes(id)) {
    return new Response("Link non più attivo", { status: 404 });
  }
  const doc = await get<DocRow>("io_documents", { id, account_id: d.account_id });
  if (!doc?.storage_path) return new Response("Documento non disponibile", { status: 404 });
  return fileResponse(doc.storage_path, doc.name, doc.mime);
}
