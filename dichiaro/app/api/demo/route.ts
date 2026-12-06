import type Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { anthropic, fileToBlock, MAX_FILE_BYTES, parseJson, SMART_MODEL, textOf, type UploadedFile } from "@/lib/ai";
import { ppwrFacts } from "@/lib/ppwr";
import { checkDemoLimit, clientIp, hashIp, recordDemoRun } from "@/lib/ratelimit";

export const maxDuration = 60;

const MAX_PER_DAY = Number(process.env.DEMO_MAX_PER_DAY || 6);

type Answers = { ruolo: string; marchio_cliente: string; contatto_alimenti: string; riutilizzabile: string };

const SYSTEM = `Sei l'assistente di Dichiaro, uno strumento che aiuta distributori e aziende italiane a organizzare la documentazione richiesta dal PPWR per un articolo di imballaggio.

Usa ESCLUSIVAMENTE i fatti verificati qui sotto per i riferimenti normativi. Non citare articoli, allegati, date o cifre che non compaiono nei fatti. Se un'informazione non c'è, scrivi che va verificata. Non affermare mai che un imballaggio "è conforme": puoi solo dire se un documento o un dato è presente, da verificare o mancante.

${ppwrFacts}

Compito: leggi la scheda tecnica (testo o documento) e le risposte dell'utente, poi restituisci SOLO un oggetto JSON con questa forma:
{
 "imballaggio": {"nome": "", "codice": null, "fornitore": null, "uso": ""},
 "componenti": [{"nome": "", "materiale": "", "note": ""}],
 "ruolo": {"fabbricante": "chi è con buona probabilità il fabbricante", "tu": "il ruolo probabile dell'utente", "spiegazione": "2-3 frasi"},
 "verifiche": [{"titolo": "", "stato": "presente|da_verificare|mancante", "dettaglio": "", "riferimento": "art./allegato dai fatti o null"}],
 "dati_mancanti": [""],
 "conservazione": "per quanto conservare la documentazione e perché",
 "email_fornitore": {"oggetto": "", "testo": "email cortese in italiano al fornitore che chiede esattamente i documenti e i dati mancanti"},
 "prossimi_passi": [""]
}
Le verifiche devono coprire almeno: dichiarazione UE di conformità, documentazione tecnica, completezza dei componenti, sostanze e metalli pesanti, PFAS se c'è contatto con alimenti, etichettatura, riutilizzabilità. Scrivi in italiano semplice, frasi brevi.`;

export async function POST(req: Request) {
  const ai = anthropic();
  if (!ai) {
    return NextResponse.json(
      { error: "Demo non ancora attiva: manca la chiave ANTHROPIC_API_KEY nelle impostazioni del sito." },
      { status: 503 }
    );
  }

  let body: { text?: string; file?: UploadedFile | null; answers?: Answers };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 });
  }
  const text = (body.text || "").trim().slice(0, 15000);
  const file = body.file || null;
  const a = body.answers;
  if (!text && !file) return NextResponse.json({ error: "Incolla il testo della scheda tecnica o carica un file." }, { status: 400 });
  if (file && Buffer.byteLength(file.data || "", "base64") > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "File troppo grande: massimo 3,5 MB." }, { status: 413 });
  }

  const ipHash = hashIp(clientIp(req));
  const limit = await checkDemoLimit("dichiaro", ipHash, MAX_PER_DAY);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Hai raggiunto il limite di ${MAX_PER_DAY} analisi al giorno. Scrivici per una prova sui tuoi articoli.` },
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
    text: `RISPOSTE DELL'UTENTE:
- Il mio ruolo nella filiera: ${a?.ruolo || "non indicato"}
- Il marchio o logo di un cliente è stampato sull'imballaggio: ${a?.marchio_cliente || "non indicato"}
- Contatto con alimenti: ${a?.contatto_alimenti || "non indicato"}
- Imballaggio riutilizzabile: ${a?.riutilizzabile || "non indicato"}

SCHEDA TECNICA:
${text || "(vedi il documento allegato)"}`,
  });

  try {
    const msg = await ai.messages.create({
      model: SMART_MODEL,
      max_tokens: 3500,
      system: SYSTEM,
      messages: [{ role: "user", content }],
    });
    const data = parseJson<Record<string, unknown>>(textOf(msg));
    await recordDemoRun("dichiaro", ipHash, {
      input_summary: (text || file?.name || "").slice(0, 300),
      result: { verifiche: Array.isArray(data.verifiche) ? data.verifiche.length : 0 },
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error("[demo] errore", err);
    return NextResponse.json({ error: "L'analisi non è riuscita. Riprova tra qualche secondo." }, { status: 502 });
  }
}
