import { supabaseAuth, validEmail } from "@/lib/auth-client";
import { localMode } from "@/lib/db";

export async function POST(req: Request) {
  const { email } = (await req.json().catch(() => ({}))) as { email?: string };
  if (!validEmail(email)) return Response.json({ error: "Scrivi un indirizzo email valido." }, { status: 400 });
  const clean = email.trim().toLowerCase();

  if (localMode()) return Response.json({ ok: true, hint: "Sviluppo locale: il codice è 000000." });

  const sb = supabaseAuth();
  if (!sb) return Response.json({ error: "Accesso non ancora configurato." }, { status: 503 });
  const { error } = await sb.auth.signInWithOtp({ email: clean, options: { shouldCreateUser: true } });
  if (error) {
    const wait = /rate|seconds/i.test(error.message);
    return Response.json(
      { error: wait ? "Hai chiesto un codice da poco: riprova tra un minuto." : "Non riusciamo a inviare il codice. Riprova." },
      { status: wait ? 429 : 500 },
    );
  }
  return Response.json({ ok: true });
}
