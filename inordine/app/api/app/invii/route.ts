import { randomBytes } from "node:crypto";
import { apiSubscriber } from "@/lib/account";
import { LINK_DAYS, type Dispatch, type DispatchItem } from "@/lib/certificati";
import { get, insert, select, update } from "@/lib/db";
import { absoluteUrl } from "@/lib/url";

type Body = {
  customer_id?: string;
  items?: DispatchItem[];
  subject?: string;
  body?: string;
  show_supplier?: boolean;
};

/**
 * Prepara un invio: salva quali documenti vanno al cliente e crea il link in sola lettura da mettere nella mail.
 * La mail non parte da qui: si apre nel programma di posta, e chi la manda la segna come inviata.
 */
export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const b = (await req.json().catch(() => ({}))) as Body;
  if (!b.customer_id) return Response.json({ error: "Manca il cliente." }, { status: 400 });
  const customer = await get("io_customers", { id: b.customer_id, account_id: account.id });
  if (!customer) return Response.json({ error: "Cliente non trovato." }, { status: 404 });
  const items = (Array.isArray(b.items) ? b.items : [])
    .slice(0, 500)
    .map((i) => ({
      code: String(i.code ?? "").slice(0, 60),
      description: i.description ? String(i.description).slice(0, 300) : null,
      supplier: i.supplier ? String(i.supplier).slice(0, 160) : null,
      document_ids: (Array.isArray(i.document_ids) ? i.document_ids : []).map(String).slice(0, 50),
    }))
    .filter((i) => i.code && i.document_ids.length);
  if (!items.length) return Response.json({ error: "Scegli almeno un prodotto con documenti." }, { status: 400 });

  // Solo documenti di questo account.
  const ids = [...new Set(items.flatMap((i) => i.document_ids))];
  const own = new Set((await select<{ id: string }>("io_documents", { account_id: account.id }, { inList: ["id", ids] })).map((d) => d.id));
  const clean = items.map((i) => ({ ...i, document_ids: i.document_ids.filter((id) => own.has(id)) })).filter((i) => i.document_ids.length);
  const token = randomBytes(18).toString("base64url");
  const expires = new Date(Date.now() + LINK_DAYS * 864e5).toISOString();
  const [d] = await insert<Dispatch>("io_dispatches", {
    account_id: account.id,
    customer_id: b.customer_id,
    token,
    items: clean,
    document_ids: [...new Set(clean.flatMap((i) => i.document_ids))],
    subject: b.subject?.slice(0, 300) ?? null,
    body: b.body?.slice(0, 20000) ?? null,
    show_supplier: !!b.show_supplier,
    status: "preparato",
    sent_at: null,
    expires_at: expires,
    revoked: false,
  });
  return Response.json({ ok: true, id: d.id, token, link: absoluteUrl(`/d/${token}`), expires_at: expires });
}

/** Segna come inviata (oppure toglie il segno) o revoca il link. */
export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { id?: string; action?: "inviato" | "annulla" | "revoca" };
  if (!b.id) return Response.json({ error: "Manca l'invio." }, { status: 400 });
  const where = { id: b.id, account_id: auth.account.id };
  if (b.action === "inviato") await update("io_dispatches", where, { status: "inviato", sent_at: new Date().toISOString() });
  else if (b.action === "annulla") await update("io_dispatches", where, { status: "preparato", sent_at: null });
  else if (b.action === "revoca") await update("io_dispatches", where, { revoked: true });
  else return Response.json({ error: "Azione non valida." }, { status: 400 });
  return Response.json({ ok: true });
}
