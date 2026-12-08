import { apiSubscriber } from "@/lib/account";
import { parsePurchasesCsv, supplierKey, type Purchase, type Supplier } from "@/lib/certificati";
import { count, insert, remove, select, update } from "@/lib/db";

const MAX_ROWS = 50000;

/**
 * Tabella "da chi ho comprato cosa": arriva dall'export degli acquisti del gestionale.
 * I fornitori si creano da soli; lo stesso fornitore scritto in modi diversi ("Rossi S.r.l.", "ROSSI SRL") resta uno.
 */
export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const body = (await req.json().catch(() => ({}))) as { csv?: string; replace?: boolean };

  const { rows, skipped, headerFound } = parsePurchasesCsv(String(body.csv ?? "").slice(0, 8_000_000));
  if (rows.length === 0) {
    return Response.json({ error: "Non abbiamo trovato righe con codice articolo e fornitore. Controlla che il file abbia queste due colonne." }, { status: 400 });
  }
  if (body.replace) await remove("io_purchases", { account_id: account.id });
  const have = body.replace ? 0 : await count("io_purchases", { account_id: account.id });
  const room = Math.max(0, MAX_ROWS - have);

  const suppliers = await select<Supplier>("io_suppliers", { account_id: account.id }, { limit: 5000 });
  const byKey = new Map(suppliers.map((s) => [supplierKey(s.name), s]));
  let created = 0;
  for (const r of rows) {
    const k = supplierKey(r.supplier) || r.supplier.toLowerCase();
    const known = byKey.get(k);
    if (!known) {
      const [s] = await insert<Supplier>("io_suppliers", { account_id: account.id, name: r.supplier, email: r.supplier_email });
      byKey.set(k, s);
      created++;
    } else {
      // Stesso fornitore scritto in due modi: tiene la grafia più leggibile ("Imballi Sud S.r.l." invece di "IMBALLI SUD SRL") e l'email se mancava.
      const patch: Record<string, string> = {};
      if (known.name === known.name.toUpperCase() && r.supplier !== r.supplier.toUpperCase()) patch.name = r.supplier;
      if (!known.email && r.supplier_email) patch.email = r.supplier_email;
      if (Object.keys(patch).length) {
        await update("io_suppliers", { id: known.id, account_id: account.id }, patch);
        Object.assign(known, patch);
      }
    }
  }

  // Righe già importate (stesso codice, fornitore, data e documento) non si duplicano se si reimporta lo stesso file.
  const existing = body.replace ? [] : await select<Purchase>("io_purchases", { account_id: account.id }, { limit: MAX_ROWS });
  const sig = (code: string, sup: string | null, date: string | null, ref: string | null) => `${code.toUpperCase()}|${sup}|${date}|${ref}`;
  const seen = new Set(existing.map((p) => sig(p.code, p.supplier_id, p.purchase_date, p.doc_ref)));
  const fresh = [];
  let dup = 0;
  for (const r of rows) {
    const sup = byKey.get(supplierKey(r.supplier) || r.supplier.toLowerCase())?.id ?? null;
    const s = sig(r.code, sup, r.purchase_date, r.doc_ref);
    if (seen.has(s)) {
      dup++;
      continue;
    }
    seen.add(s);
    fresh.push({ account_id: account.id, supplier_id: sup, code: r.code, description: r.description, purchase_date: r.purchase_date, doc_ref: r.doc_ref, lot: r.lot });
  }
  const slice = fresh.slice(0, room);
  for (let i = 0; i < slice.length; i += 500) await insert("io_purchases", slice.slice(i, i + 500));
  return Response.json({
    ok: true,
    added: slice.length,
    suppliers: created,
    skipped: skipped + (fresh.length - slice.length),
    duplicates: dup,
    undated: slice.filter((r) => !r.purchase_date).length,
    headerFound,
  });
}

/** Abbinamento fatto a mano: "questo codice lo compro da questo fornitore" (per i prodotti che non compaiono negli acquisti). */
export async function PUT(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const b = (await req.json().catch(() => ({}))) as { code?: string; supplier_id?: string; supplier_name?: string };
  const code = String(b.code ?? "").trim().slice(0, 60);
  if (!code) return Response.json({ error: "Manca il codice." }, { status: 400 });
  let supplierId = b.supplier_id ?? null;
  if (!supplierId && b.supplier_name?.trim()) {
    const name = b.supplier_name.trim().slice(0, 160);
    const all = await select<Supplier>("io_suppliers", { account_id: auth.account.id }, { limit: 5000 });
    supplierId = all.find((s) => supplierKey(s.name) === supplierKey(name))?.id ?? (await insert<Supplier>("io_suppliers", { account_id: auth.account.id, name }))[0].id;
  }
  if (!supplierId) return Response.json({ error: "Scegli il fornitore." }, { status: 400 });
  await insert("io_purchases", { account_id: auth.account.id, supplier_id: supplierId, code, description: null, purchase_date: null, doc_ref: "abbinato a mano", lot: null });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const url = new URL(req.url);
  if (url.searchParams.get("tutti") === "1") await remove("io_purchases", { account_id: auth.account.id });
  else if (url.searchParams.get("id")) await remove("io_purchases", { id: url.searchParams.get("id") as string, account_id: auth.account.id });
  else return Response.json({ error: "Niente da eliminare." }, { status: 400 });
  return Response.json({ ok: true });
}
