import { apiSubscriber, checkLimit, recordUsage } from "@/lib/account";
import { MAX_FILE_BYTES, type UploadedFile } from "@/lib/ai";
import { processOrder } from "@/lib/orders";

export const maxDuration = 60;

export async function POST(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;

  const body = (await req.json().catch(() => ({}))) as { text?: string; file?: UploadedFile | null; customerId?: string | null };
  const text = String(body.text ?? "").trim().slice(0, 20000);
  const file = body.file ?? null;
  if (!text && !file) return Response.json({ error: "Incolla il testo dell'ordine o carica un file." }, { status: 400 });
  if (file && Buffer.byteLength(file.data || "", "base64") > MAX_FILE_BYTES) {
    return Response.json({ error: "File troppo grande: massimo 3,5 MB." }, { status: 413 });
  }

  const limit = await checkLimit(account, "orders");
  if (!limit.ok) {
    return Response.json({ error: `Hai usato tutti i ${limit.limit} ordini del mese. Passa al piano superiore da Impostazioni.` }, { status: 429 });
  }

  const res = await processOrder(account, {
    text,
    file,
    customerId: body.customerId ?? null,
    source: file ? (file.type.startsWith("image/") ? "foto" : file.type === "application/pdf" ? "pdf" : "file") : "testo",
  });
  if (!res.ok) return Response.json({ error: res.error }, { status: res.status });
  await recordUsage(account.id, "orders");
  return Response.json({ id: res.order.id, usedAi: res.usedAi });
}
