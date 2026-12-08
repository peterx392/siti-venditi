import { apiSubscriber } from "@/lib/account";
import type { DocRow } from "@/lib/certificati";
import { get } from "@/lib/db";
import { fileResponse } from "@/lib/files";

/** Apre o scarica un documento dell'account (link firmato di 10 minuti in produzione). */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  const doc = await get<DocRow>("io_documents", { id, account_id: auth.account.id });
  if (!doc?.storage_path) return new Response("Documento non trovato", { status: 404 });
  return fileResponse(doc.storage_path, doc.name, doc.mime);
}
