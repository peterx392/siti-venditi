import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { supabaseAdmin } from "./supabase";

/**
 * Accesso ai dati dell'app. In produzione usa Supabase (chiave service role, solo lato server).
 * In sviluppo, con LOCAL_DB=1 e fuori da Vercel, usa un file JSON in .data/ per provare l'app senza servizi esterni.
 * Ogni query dell'app filtra sempre per account_id: nessun dato di un cliente è visibile a un altro.
 */

export type Row = Record<string, unknown>;
export type Where = Record<string, string | number | boolean | null>;
export type Opts = {
  order?: [string, "asc" | "desc"];
  limit?: number;
  gte?: [string, string];
  inList?: [string, string[]];
};

export function localMode(): boolean {
  return process.env.LOCAL_DB === "1" && !process.env.VERCEL;
}

export function dbReady(): boolean {
  return localMode() || supabaseAdmin() !== null;
}

/* ---------- archivio locale (solo sviluppo) ---------- */

const FILE = path.join(process.cwd(), ".data", "db.json");
type Store = Record<string, Row[]>;

function readStore(): Store {
  if (!existsSync(FILE)) return {};
  return JSON.parse(readFileSync(FILE, "utf8")) as Store;
}

function writeStore(s: Store) {
  mkdirSync(path.dirname(FILE), { recursive: true });
  writeFileSync(FILE, JSON.stringify(s, null, 1));
}

function matches(row: Row, where: Where, opts?: Opts): boolean {
  for (const [k, v] of Object.entries(where)) if ((row[k] ?? null) !== v) return false;
  if (opts?.gte && String(row[opts.gte[0]] ?? "") < opts.gte[1]) return false;
  if (opts?.inList && !opts.inList[1].includes(String(row[opts.inList[0]]))) return false;
  return true;
}

/* ---------- API comune ---------- */

function sb() {
  const c = supabaseAdmin();
  if (!c) throw new Error("Database non configurato: imposta SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.");
  return c;
}

export async function select<T = Row>(table: string, where: Where, opts: Opts = {}): Promise<T[]> {
  if (localMode()) {
    let rows = (readStore()[table] ?? []).filter((r) => matches(r, where, opts));
    if (opts.order) {
      const [f, dir] = opts.order;
      rows = rows.sort((a, b) => (String(a[f] ?? "") < String(b[f] ?? "") ? -1 : 1) * (dir === "asc" ? 1 : -1));
    }
    if (opts.limit) rows = rows.slice(0, opts.limit);
    return rows as T[];
  }
  const eq = Object.fromEntries(Object.entries(where).filter(([, v]) => v !== null)) as Record<string, string | number | boolean>;
  let q = sb().from(table).select("*").match(eq);
  for (const [k, v] of Object.entries(where)) if (v === null) q = q.is(k, null);
  if (opts.gte) q = q.gte(opts.gte[0], opts.gte[1]);
  if (opts.inList) q = q.in(opts.inList[0], opts.inList[1]);
  if (opts.order) q = q.order(opts.order[0], { ascending: opts.order[1] === "asc" });
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

export async function get<T = Row>(table: string, where: Where): Promise<T | null> {
  const rows = await select<T>(table, where, { limit: 1 });
  return rows[0] ?? null;
}

export async function count(table: string, where: Where, opts: Opts = {}): Promise<number> {
  if (localMode()) return (await select(table, where, opts)).length;
  let q = sb().from(table).select("id", { count: "exact", head: true }).match(where);
  if (opts.gte) q = q.gte(opts.gte[0], opts.gte[1]);
  if (opts.inList) q = q.in(opts.inList[0], opts.inList[1]);
  const { count: n, error } = await q;
  if (error) throw new Error(error.message);
  return n ?? 0;
}

export async function insert<T = Row>(table: string, rows: Row | Row[]): Promise<T[]> {
  const list = (Array.isArray(rows) ? rows : [rows]).map((r) => ({
    id: randomUUID(),
    created_at: new Date().toISOString(),
    ...r,
  }));
  if (list.length === 0) return [];
  if (localMode()) {
    const s = readStore();
    s[table] = [...(s[table] ?? []), ...list];
    writeStore(s);
    return list as T[];
  }
  const { data, error } = await sb().from(table).insert(list).select("*");
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

export async function update<T = Row>(table: string, where: Where, patch: Row): Promise<T[]> {
  if (Object.keys(where).length === 0) throw new Error("update senza filtro");
  if (localMode()) {
    const s = readStore();
    const out: Row[] = [];
    s[table] = (s[table] ?? []).map((r) => {
      if (!matches(r, where)) return r;
      const next = { ...r, ...patch };
      out.push(next);
      return next;
    });
    writeStore(s);
    return out as T[];
  }
  const { data, error } = await sb().from(table).update(patch).match(where).select("*");
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

export async function remove(table: string, where: Where): Promise<void> {
  if (Object.keys(where).length === 0) throw new Error("delete senza filtro");
  if (localMode()) {
    const s = readStore();
    s[table] = (s[table] ?? []).filter((r) => !matches(r, where));
    writeStore(s);
    return;
  }
  const { error } = await sb().from(table).delete().match(where);
  if (error) throw new Error(error.message);
}
