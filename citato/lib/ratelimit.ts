import { createHash } from "node:crypto";
import { supabaseAdmin } from "./supabase";

const memory = new Map<string, number[]>();

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : req.headers.get("x-real-ip")) || "unknown";
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "solo-sviluppo-locale";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * Limita le esecuzioni delle demo per IP nelle ultime 24 ore, per tenere sotto controllo i costi AI.
 * Usa Supabase se configurato, altrimenti un contatore in memoria (valido per singola istanza).
 */
export async function checkDemoLimit(product: string, ipHash: string, maxPerDay: number) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const db = supabaseAdmin();
  if (db) {
    const { count, error } = await db
      .from("demo_runs")
      .select("id", { count: "exact", head: true })
      .eq("product", product)
      .eq("ip_hash", ipHash)
      .gte("created_at", since.toISOString());
    if (!error) return { allowed: (count ?? 0) < maxPerDay, used: count ?? 0 };
  }
  const key = `${product}:${ipHash}`;
  const recent = (memory.get(key) || []).filter((t) => t > since.getTime());
  memory.set(key, recent);
  return { allowed: recent.length < maxPerDay, used: recent.length };
}

export async function recordDemoRun(
  product: string,
  ipHash: string,
  data: { input_summary?: string; result?: unknown; email?: string | null }
) {
  const key = `${product}:${ipHash}`;
  memory.set(key, [...(memory.get(key) || []), Date.now()]);
  const db = supabaseAdmin();
  if (!db) return;
  await db.from("demo_runs").insert({
    product,
    ip_hash: ipHash,
    input_summary: data.input_summary?.slice(0, 500) ?? null,
    result: data.result ?? null,
    email: data.email ?? null,
  });
}
