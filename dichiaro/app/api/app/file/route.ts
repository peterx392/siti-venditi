import { apiSubscriber } from "@/lib/account";
import { get } from "@/lib/db";
import type { DocumentRow } from "@/lib/fascicolo";
import { fileResponse } from "@/lib/files";

export async function GET(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const id = new URL(req.url).searchParams.get("id");
  const doc = id ? await get<DocumentRow>("dc_documents", { id, account_id: auth.account.id }) : null;
  if (!doc?.storage_path) return new Response("File non disponibile", { status: 404 });
  return fileResponse(doc.storage_path, doc.name, doc.mime);
}
