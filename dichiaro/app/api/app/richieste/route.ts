import { apiSubscriber } from "@/lib/account";
import { get, insert, remove, select, update } from "@/lib/db";
import { requestTemplate, type Article, type Supplier } from "@/lib/fascicolo";

/** Crea una richiesta al fornitore per uno o più articoli. */
export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const b = (await req.json().catch(() => ({}))) as { articleIds?: string[]; supplierId?: string; all?: boolean };
  const all = await select<Article>("dc_articles", { account_id: account.id }, { limit: 5000 });

  // Tutti i fornitori in un clic: una bozza per ogni fornitore con articoli incompleti, saltando gli articoli
  // che hanno già una richiesta aperta (bozza o inviata) per non chiedere due volte la stessa cosa.
  if (b.all) {
    const [suppliers, open] = await Promise.all([
      select<Supplier>("dc_suppliers", { account_id: account.id }),
      select<{ article_ids: string[]; status: string }>("dc_requests", { account_id: account.id }),
    ]);
    const asked = new Set(open.filter((r) => r.status !== "ricevuta").flatMap((r) => r.article_ids));
    const rows = [];
    for (const s of suppliers) {
      const arts = all.filter((a) => a.supplier_id === s.id && a.completeness < 100 && !asked.has(a.id));
      if (!arts.length) continue;
      const t = requestTemplate(account, s, arts);
      rows.push({ account_id: account.id, supplier_id: s.id, article_ids: arts.map((a) => a.id), subject: t.subject, body: t.body, status: "bozza" });
    }
    if (!rows.length) return Response.json({ error: "Non c'è niente di nuovo da chiedere: ogni articolo incompleto ha già una richiesta aperta." }, { status: 400 });
    await insert("dc_requests", rows);
    const orphan = all.filter((a) => !a.supplier_id && a.completeness < 100).length;
    return Response.json({ ok: true, created: rows.length, articles: rows.reduce((n, r) => n + r.article_ids.length, 0), orphan });
  }

  let articles = all.filter((a) => b.articleIds?.includes(a.id));
  if (!articles.length && b.supplierId) articles = all.filter((a) => a.supplier_id === b.supplierId && a.completeness < 100);
  if (!articles.length) return Response.json({ error: "Nessun articolo con documenti mancanti." }, { status: 400 });
  const supplierId = b.supplierId ?? articles[0].supplier_id;
  const supplier = supplierId ? await get<Supplier>("dc_suppliers", { id: supplierId, account_id: account.id }) : null;
  const t = requestTemplate(account, supplier, articles);
  const [r] = await insert<{ id: string }>("dc_requests", {
    account_id: account.id,
    supplier_id: supplier?.id ?? null,
    article_ids: articles.map((a) => a.id),
    subject: t.subject,
    body: t.body,
    status: "bozza",
  });
  return Response.json({ ok: true, id: r.id });
}

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { id?: string; status?: string; subject?: string; body?: string; supplierId?: string };
  if (!b.id) return Response.json({ error: "Manca la richiesta." }, { status: 400 });
  const patch: Record<string, unknown> = {};
  if (b.subject !== undefined) patch.subject = b.subject.slice(0, 200);
  if (b.body !== undefined) patch.body = b.body.slice(0, 6000);
  if (b.supplierId) {
    const sup = await get<Supplier>("dc_suppliers", { id: b.supplierId, account_id: auth.account.id });
    if (!sup) return Response.json({ error: "Fornitore non trovato." }, { status: 404 });
    patch.supplier_id = sup.id;
  }
  if (b.status === "inviata") Object.assign(patch, { status: "inviata", sent_at: new Date().toISOString() });
  if (b.status === "ricevuta") Object.assign(patch, { status: "ricevuta", received_at: new Date().toISOString() });
  if (b.status === "bozza") Object.assign(patch, { status: "bozza", sent_at: null, received_at: null });
  await update("dc_requests", { id: b.id, account_id: auth.account.id }, patch);
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Manca la richiesta." }, { status: 400 });
  await remove("dc_requests", { id, account_id: auth.account.id });
  return Response.json({ ok: true });
}
