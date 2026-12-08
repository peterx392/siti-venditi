import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { localMode } from "./db";
import { supabaseAdmin } from "./supabase";

/** Documenti dei prodotti: bucket privato "certificati" su Supabase, cartella .data/files in sviluppo locale. */
const BUCKET = "certificati";
const LOCAL_DIR = path.join(process.cwd(), ".data", "files");

export async function saveFile(key: string, base64: string, mime: string): Promise<string | null> {
  const buf = Buffer.from(base64, "base64");
  if (localMode()) {
    const p = path.join(LOCAL_DIR, key);
    mkdirSync(path.dirname(p), { recursive: true });
    writeFileSync(p, buf);
    return key;
  }
  const sb = supabaseAdmin();
  if (!sb) return null;
  const { error } = await sb.storage.from(BUCKET).upload(key, buf, { contentType: mime, upsert: true });
  if (error) {
    console.error("[file] upload", error.message);
    return null;
  }
  return key;
}

/** Risposta HTTP con il file: in locale lo legge dal disco, in produzione reindirizza a un link firmato di 10 minuti. */
export async function fileResponse(key: string, name: string, mime: string | null): Promise<Response> {
  if (localMode()) {
    const p = path.join(LOCAL_DIR, key);
    if (!existsSync(p)) return new Response("File non trovato", { status: 404 });
    return new Response(readFileSync(p), {
      headers: { "Content-Type": mime ?? "application/octet-stream", "Content-Disposition": `inline; filename="${encodeURIComponent(name)}"` },
    });
  }
  const sb = supabaseAdmin();
  if (!sb) return new Response("Archivio non configurato", { status: 503 });
  const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(key, 600, { download: name });
  if (error || !data) return new Response("File non disponibile", { status: 404 });
  return Response.redirect(data.signedUrl, 302);
}
