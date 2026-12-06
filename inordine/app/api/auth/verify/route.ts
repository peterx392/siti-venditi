import { createHash } from "node:crypto";
import { supabaseAuth, validEmail } from "@/lib/auth-client";
import { localMode } from "@/lib/db";
import { startSession } from "@/lib/session";

function safeNext(v: unknown): string {
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") ? v : "/app";
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: string; code?: string; next?: string };
  const code = String(body.code ?? "").replace(/\D/g, "");
  if (!validEmail(body.email) || code.length < 6) {
    return Response.json({ error: "Controlla email e codice." }, { status: 400 });
  }
  const email = body.email.trim().toLowerCase();

  if (localMode()) {
    if (code !== "000000") return Response.json({ error: "Codice non valido." }, { status: 400 });
    const uid = createHash("sha256").update(email).digest("hex").slice(0, 32);
    await startSession(uid, email);
    return Response.json({ ok: true, next: safeNext(body.next) });
  }

  const sb = supabaseAuth();
  if (!sb) return Response.json({ error: "Accesso non ancora configurato." }, { status: 503 });
  const { data, error } = await sb.auth.verifyOtp({ email, token: code, type: "email" });
  if (error || !data.user) return Response.json({ error: "Codice non valido o scaduto." }, { status: 400 });
  await startSession(data.user.id, email);
  return Response.json({ ok: true, next: safeNext(body.next) });
}
