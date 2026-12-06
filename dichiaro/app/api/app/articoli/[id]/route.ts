import { randomBytes } from "node:crypto";
import { apiSubscriber } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { get, remove, update } from "@/lib/db";
import { normalize, roleFor, type Article, type Status } from "@/lib/fascicolo";

type Body = {
  name?: string;
  code?: string;
  supplier_id?: string | null;
  role?: Article["role"];
  own_brand?: boolean;
  food_contact?: boolean;
  reusable?: boolean;
  item?: { key: string; status?: Status; note?: string };
  share?: boolean;
};

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const { id } = await ctx.params;
  const a = await get<Article>("dc_articles", { id, account_id: account.id });
  if (!a) return Response.json({ error: "Articolo non trovato." }, { status: 404 });
  const b = (await req.json().catch(() => ({}))) as Body;

  const next: Article = { ...a };
  if (b.name) next.name = b.name.slice(0, 200);
  if (b.code) next.code = b.code.slice(0, 60);
  if (b.supplier_id !== undefined) next.supplier_id = b.supplier_id;
  if (typeof b.own_brand === "boolean") next.own_brand = b.own_brand;
  if (typeof b.food_contact === "boolean") next.food_contact = b.food_contact;
  if (typeof b.reusable === "boolean") next.reusable = b.reusable;
  next.role = b.role ?? roleFor(next.own_brand, a.role);
  if (b.item) {
    next.checklist = a.checklist.map((c) =>
      c.key === b.item!.key
        ? { ...c, status: b.item!.status ?? c.status, note: b.item!.note !== undefined ? b.item!.note.slice(0, 500) : c.note, source: b.item!.status === "presente" && !c.source ? "Verificato a mano" : c.source }
        : c,
    );
  }
  if (typeof b.share === "boolean") {
    const plan = appConfig.plans.find((p) => p.id === account.plan);
    if (b.share && !plan?.caps.share) return Response.json({ error: "Il link per i clienti è incluso nel piano Distributore Pro." }, { status: 402 });
    next.share_enabled = b.share;
    if (b.share && !next.share_token) next.share_token = randomBytes(12).toString("base64url");
  }
  const n = normalize(next);
  await update("dc_articles", { id, account_id: account.id }, {
    name: next.name,
    code: next.code,
    supplier_id: next.supplier_id,
    role: next.role,
    own_brand: next.own_brand,
    food_contact: next.food_contact,
    reusable: next.reusable,
    checklist: n.checklist,
    completeness: n.completeness,
    share_enabled: next.share_enabled,
    share_token: next.share_token,
    updated_at: new Date().toISOString(),
  });
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  await remove("dc_articles", { id, account_id: auth.account.id });
  return Response.json({ ok: true });
}
