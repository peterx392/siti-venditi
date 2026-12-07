import { NextResponse } from "next/server";
import { site } from "@/lib/site";
import { supabaseAdmin } from "@/lib/supabase";
import { clientIp, hashIp } from "@/lib/ratelimit";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }

  // Honeypot: i bot compilano il campo nascosto.
  if (clean(body.website)) return NextResponse.json({ ok: true });

  const lead = {
    product: site.product,
    name: clean(body.name, 120),
    email: clean(body.email, 160).toLowerCase(),
    company: clean(body.company, 160),
    phone: clean(body.phone, 40) || null,
    topic: clean(body.topic, 120) || null,
    message: clean(body.message, 2000) || null,
    page: clean(body.page, 200) || null,
    consent: body.consent === "on" || body.consent === true,
    ip_hash: hashIp(clientIp(req)),
  };

  if (!lead.name || !lead.company) return NextResponse.json({ error: "Inserisci nome e azienda" }, { status: 400 });
  if (!EMAIL.test(lead.email)) return NextResponse.json({ error: "Email non valida" }, { status: 400 });
  if (!lead.consent) return NextResponse.json({ error: "Serve il consenso al ricontatto" }, { status: 400 });

  const db = supabaseAdmin();
  if (!db) {
    // Senza database la richiesta andrebbe persa: meglio dirlo che fingere un invio riuscito.
    console.error("[lead] Supabase non configurato: richiesta non salvata");
    return NextResponse.json(
      { error: `Il modulo non è ancora attivo. Scrivici a ${site.legal.email}: ti rispondiamo noi.` },
      { status: 503 },
    );
  }
  const { error } = await db.from("leads").insert(lead);
  if (error) {
    console.error("[lead] errore salvataggio", error.message);
    return NextResponse.json({ error: "Non siamo riusciti a salvare la richiesta" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, stored: true });
}
