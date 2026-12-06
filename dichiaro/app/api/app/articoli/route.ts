import { apiSubscriber } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { count, insert, select } from "@/lib/db";
import { emptyChecklist, normalize, type Article, type Supplier } from "@/lib/fascicolo";

/** Crea un articolo a mano o importa un elenco CSV (codice;nome;fornitore). */
export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const plan = appConfig.plans.find((p) => p.id === account.plan);
  const b = (await req.json().catch(() => ({}))) as { code?: string; name?: string; csv?: string };
  const have = await count("dc_articles", { account_id: account.id });
  const room = Math.max(0, (plan?.caps.articles ?? 0) - have);

  const rows: { code: string; name: string; supplier?: string }[] = [];
  if (b.csv) {
    const lines = b.csv.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
    const delim = [";", "\t", ","].sort((x, y) => lines[0].split(y).length - lines[0].split(x).length)[0];
    for (const l of lines) {
      const [code, name, supplier] = l.split(delim).map((c) => c.trim().replace(/^"|"$/g, ""));
      if (!code || !name || /^codice$/i.test(code)) continue;
      rows.push({ code: code.slice(0, 60), name: name.slice(0, 200), supplier: supplier?.slice(0, 120) });
    }
  } else if (b.code && b.name) rows.push({ code: b.code.trim().slice(0, 60), name: b.name.trim().slice(0, 200) });
  if (!rows.length) return Response.json({ error: "Servono codice e nome." }, { status: 400 });
  if (room === 0) return Response.json({ error: `Hai raggiunto i ${plan?.caps.articles} articoli del piano.` }, { status: 409 });

  const existing = new Set((await select<Article>("dc_articles", { account_id: account.id }, { limit: 5000 })).map((a) => a.code));
  const suppliers = await select<Supplier>("dc_suppliers", { account_id: account.id });
  const fresh = rows.filter((r) => !existing.has(r.code)).slice(0, room);
  const base = normalize({ checklist: emptyChecklist(), food_contact: false, reusable: false });
  const out = [];
  for (const r of fresh) {
    let supplierId: string | null = null;
    if (r.supplier) {
      let s = suppliers.find((x) => x.name.toLowerCase() === r.supplier!.toLowerCase());
      if (!s) {
        [s] = await insert<Supplier>("dc_suppliers", { account_id: account.id, name: r.supplier });
        suppliers.push(s);
      }
      supplierId = s.id;
    }
    out.push({ account_id: account.id, code: r.code, name: r.name, supplier_id: supplierId, role: "da_capire", own_brand: false, food_contact: false, reusable: false, share_enabled: false, components: [], checklist: base.checklist, completeness: base.completeness });
  }
  for (let i = 0; i < out.length; i += 300) await insert("dc_articles", out.slice(i, i + 300));
  return Response.json({ ok: true, added: out.length, skipped: rows.length - out.length });
}
