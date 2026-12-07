import type Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { anthropic, fileToBlock, FAST_MODEL, MAX_FILE_BYTES, parseJson, textOf, type UploadedFile } from "@/lib/ai";
import { catalog, catalogCodes, catalogForPrompt } from "@/lib/catalog";
import { checkDemoLimit, clientIp, hashIp, recordDemoRun } from "@/lib/ratelimit";

export const maxDuration = 60;

const MAX_PER_DAY = Number(process.env.DEMO_MAX_PER_DAY || 8);

type Line = {
  testo_originale: string;
  quantita: number | null;
  unita: string | null;
  codice: string | null;
  descrizione_catalogo: string | null;
  confidenza: "alta" | "media" | "bassa";
  motivo: string;
  alternative: string[];
};

type Extraction = {
  is_order: boolean;
  cliente: { nome: string | null; email: string | null };
  riferimento: string | null;
  data_consegna: string | null;
  indirizzo_consegna: string | null;
  righe: Line[];
  note: string | null;
  domande_al_cliente: string[];
};

const SYSTEM = `Sei il motore di Inordine: leggi ordini B2B italiani (email, PDF, foto) e li trasformi in righe d'ordine abbinate al catalogo del distributore.

Regole:
- Riporta TUTTE le righe d'ordine del cliente, una per articolo richiesto, anche quelle che non trovano un articolo nel catalogo: in quel caso codice null, confidenza "bassa" e nel motivo scrivi che l'articolo non è a catalogo. Non saltare mai una riga.
- Abbina ogni riga a UN codice del catalogo fornito. Usa solo codici presenti nel catalogo, mai inventati.
- "confidenza": "alta" se la descrizione identifica un solo articolo; "media" se ci sono più candidati plausibili; "bassa" se manca un dato essenziale (misura, taglia, tipo) o nessun articolo corrisponde.
- Se la confidenza non è alta, metti in "alternative" fino a 3 altri codici plausibili e scrivi in "domande_al_cliente" la domanda precisa da fare.
- Interpreta quantità e unità (es. "2 cartoni" di un articolo venduto a cartone = 2). Se l'unità dell'ordine è diversa da quella di catalogo, segnalalo nel "motivo".
- "motivo": una frase breve in italiano che spiega l'abbinamento.
- Date in formato AAAA-MM-GG quando ricavabili; se l'anno manca usa il prossimo giorno futuro coerente con il 2026.
- Se il documento non è un ordine, restituisci is_order=false e righe vuote.
Rispondi SOLO con un oggetto JSON con questa forma:
{"is_order":true,"cliente":{"nome":null,"email":null},"riferimento":null,"data_consegna":null,"indirizzo_consegna":null,"righe":[{"testo_originale":"","quantita":0,"unita":"","codice":"","descrizione_catalogo":"","confidenza":"alta","motivo":"","alternative":[]}],"note":null,"domande_al_cliente":[]}`;

export async function POST(req: Request) {
  const ai = anthropic();
  if (!ai) {
    return NextResponse.json(
      { error: "Demo non ancora attiva: manca la chiave ANTHROPIC_API_KEY nelle impostazioni del sito." },
      { status: 503 }
    );
  }

  let body: { text?: string; file?: UploadedFile | null };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }
  const text = (body.text || "").trim().slice(0, 12000);
  const file = body.file || null;
  if (!text && !file) return NextResponse.json({ error: "Incolla il testo di un ordine o carica un file." }, { status: 400 });
  if (file && Buffer.byteLength(file.data || "", "base64") > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "File troppo grande: massimo 3,5 MB." }, { status: 413 });
  }

  const ipHash = hashIp(clientIp(req));
  const limit = await checkDemoLimit("inordine", ipHash, MAX_PER_DAY);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Hai raggiunto il limite di ${MAX_PER_DAY} prove al giorno. Scrivici per una prova completa sui tuoi ordini.` },
      { status: 429 }
    );
  }

  const content: Anthropic.ContentBlockParam[] = [];
  if (file) {
    const block = fileToBlock(file);
    if (!block) return NextResponse.json({ error: "Formato non supportato: usa PDF, JPG, PNG, WEBP o TXT." }, { status: 415 });
    content.push(block);
  }
  content.push({
    type: "text",
    text: `CATALOGO (codice | descrizione | unità di vendita):\n${catalogForPrompt()}\n\nORDINE DA ELABORARE:\n${text || "(vedi il documento allegato)"}`,
  });

  const started = Date.now();
  try {
    const msg = await ai.messages.create({
      model: FAST_MODEL,
      max_tokens: 3000,
      system: SYSTEM,
      messages: [{ role: "user", content }],
    });
    const data = parseJson<Extraction>(textOf(msg));

    // Difesa: nessun codice inventato può uscire dalla demo.
    const byCode = new Map(catalog.map((c) => [c.code, c]));
    data.righe = (data.righe || []).map((r) => {
      const valid = r.codice && catalogCodes.has(r.codice);
      return {
        ...r,
        codice: valid ? r.codice : null,
        descrizione_catalogo: valid ? byCode.get(r.codice!)!.description : null,
        confidenza: valid ? r.confidenza : "bassa",
        alternative: (r.alternative || []).filter((a) => catalogCodes.has(a)).slice(0, 3),
      };
    });

    const result = { ...data, elapsed_ms: Date.now() - started };
    await recordDemoRun("inordine", ipHash, {
      input_summary: (text || file?.name || "").slice(0, 300),
      result: { righe: data.righe.length, is_order: data.is_order },
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error("[demo] errore", err);
    return NextResponse.json({ error: "L'analisi non è riuscita. Riprova tra qualche secondo." }, { status: 502 });
  }
}
