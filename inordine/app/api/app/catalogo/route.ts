import { apiSubscriber } from "@/lib/account";
import { insert, remove, select } from "@/lib/db";
import { parseCatalogCsv, type CatalogRow } from "@/lib/orders";

const MAX_ITEMS = 5000;

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const body = (await req.json().catch(() => ({}))) as {
    csv?: string;
    replace?: boolean;
    item?: { code?: string; description?: string; unit?: string; keywords?: string };
  };

  if (body.item) {
    const code = String(body.item.code ?? "").trim().slice(0, 60);
    const description = String(body.item.description ?? "").trim().slice(0, 300);
    if (!code || !description) return Response.json({ error: "Servono codice e descrizione." }, { status: 400 });
    const existing = await select<CatalogRow>("io_catalog", { account_id: account.id, code });
    if (existing.length) return Response.json({ error: "Questo codice esiste già." }, { status: 409 });
    await insert("io_catalog", { account_id: account.id, code, description, unit: body.item.unit || null, keywords: body.item.keywords || null });
    return Response.json({ ok: true, added: 1 });
  }

  const { rows, skipped } = parseCatalogCsv(String(body.csv ?? "").slice(0, 3_000_000));
  if (rows.length === 0) return Response.json({ error: "Non abbiamo trovato righe con codice e descrizione." }, { status: 400 });
  if (body.replace) await remove("io_catalog", { account_id: account.id });
  const existing = body.replace ? [] : await select<CatalogRow>("io_catalog", { account_id: account.id }, { limit: 20000 });
  const have = new Set(existing.map((e) => e.code));
  const fresh = rows.filter((r) => !have.has(r.code)).slice(0, Math.max(0, MAX_ITEMS - existing.length));
  for (let i = 0; i < fresh.length; i += 500) {
    await insert("io_catalog", fresh.slice(i, i + 500).map((r) => ({ ...r, account_id: account.id })));
  }
  return Response.json({ ok: true, added: fresh.length, skipped: skipped + (rows.length - fresh.length) });
}

export async function DELETE(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Manca l'articolo." }, { status: 400 });
  await remove("io_catalog", { id, account_id: auth.account.id });
  return Response.json({ ok: true });
}
