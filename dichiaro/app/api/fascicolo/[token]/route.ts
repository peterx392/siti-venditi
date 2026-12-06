import { get } from "@/lib/db";
import type { Article, DocumentRow } from "@/lib/fascicolo";
import { fileResponse } from "@/lib/files";

/** Download pubblico di un documento, solo se il fascicolo è condiviso. */
export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const article = await get<Article & { account_id: string }>("dc_articles", { share_token: token, share_enabled: true });
  const id = new URL(req.url).searchParams.get("doc");
  if (!article || !id) return new Response("Non disponibile", { status: 404 });
  const doc = await get<DocumentRow>("dc_documents", { id, article_id: article.id, account_id: article.account_id });
  if (!doc?.storage_path) return new Response("Non disponibile", { status: 404 });
  return fileResponse(doc.storage_path, doc.name, doc.mime);
}
