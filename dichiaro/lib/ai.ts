import { jsonrepair } from "jsonrepair";
import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null | undefined;

export function anthropic(): Anthropic | null {
  if (client !== undefined) return client;
  client = process.env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }) : null;
  return client;
}

/** Modello veloce ed economico per estrazioni e analisi. */
export const FAST_MODEL = process.env.ANTHROPIC_MODEL_FAST || "claude-haiku-5-5";
/** Modello più capace, usato dove serve ragionare meglio (es. ricerca web). */
export const SMART_MODEL = process.env.ANTHROPIC_MODEL_SMART || "claude-sonnet-5-5";

export function textOf(message: Anthropic.Message): string {
  return message.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
}

/** Estrae il primo oggetto JSON valido da una risposta testuale del modello. */
export function parseJson<T>(raw: string): T {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : raw;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Risposta del modello senza JSON");
  const slice = body.slice(start, end + 1);
  try {
    return JSON.parse(slice) as T;
  } catch {
    // Il modello a volte lascia virgolette non escapate o virgole mancanti: si ripara invece di fallire.
    return JSON.parse(jsonrepair(slice)) as T;
  }
}

export type UploadedFile = { name: string; type: string; data: string };

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"] as const;
type ImageType = (typeof IMAGE_TYPES)[number];

/** Converte un file caricato (base64) nel blocco di contenuto giusto per Claude. */
export function fileToBlock(file: UploadedFile): Anthropic.ContentBlockParam | null {
  if (file.type === "application/pdf") {
    return { type: "document", source: { type: "base64", media_type: "application/pdf", data: file.data } };
  }
  if ((IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return { type: "image", source: { type: "base64", media_type: file.type as ImageType, data: file.data } };
  }
  if (file.type.startsWith("text/") || file.name.endsWith(".csv") || file.name.endsWith(".txt")) {
    const text = Buffer.from(file.data, "base64").toString("utf8").slice(0, 30000);
    return { type: "text", text: `Contenuto del file ${file.name}:\n${text}` };
  }
  return null;
}

export const MAX_FILE_BYTES = 3_500_000;
