import { checkLimit, isActive, recordUsage, type Account } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { dbReady, select } from "@/lib/db";
import { processOrder } from "@/lib/orders";

export const maxDuration = 60;

/**
 * Inoltro email degli ordini (formato inbound di Postmark; compatibile con servizi che mandano JSON simile).
 * URL da configurare nel servizio email: /api/inbound?chiave=<chiave mostrata in Impostazioni>.
 */
type Postmark = {
  From?: string;
  FromFull?: { Email?: string; Name?: string };
  Subject?: string;
  TextBody?: string;
  StrippedTextReply?: string;
  Attachments?: { Name: string; Content: string; ContentType: string; ContentLength?: number }[];
};

export async function POST(req: Request) {
  const key = new URL(req.url).searchParams.get("chiave");
  if (!key || key.length < 20) return new Response("Chiave mancante", { status: 401 });
  if (!dbReady()) return new Response("Servizio non ancora configurato", { status: 503 });
  const accounts = await select<Account>("accounts", { product: appConfig.product });
  const account = accounts.find((a) => (a.settings as { inbound_key?: string } | null)?.inbound_key === key);
  if (!account || !isActive(account)) return new Response("Chiave non valida", { status: 401 });
  if (account.plan !== "pro") return new Response("Inoltro email incluso nel piano Pro", { status: 402 });

  const mail = (await req.json().catch(() => ({}))) as Postmark;
  const limit = await checkLimit(account, "orders");
  if (!limit.ok) return new Response("Limite mensile raggiunto", { status: 429 });

  const att = (mail.Attachments ?? []).find((a) => /pdf|image\/(jpeg|png|webp)|text\/csv|text\/plain/.test(a.ContentType));
  const text = [mail.Subject ? `Oggetto: ${mail.Subject}` : "", mail.TextBody ?? ""].filter(Boolean).join("\n\n").slice(0, 20000);
  const res = await processOrder(account, {
    text,
    file: att && att.Content.length < 4_800_000 ? { name: att.Name, type: att.ContentType, data: att.Content } : null,
    customerId: null,
    source: "email",
    senderEmail: mail.FromFull?.Email ?? mail.From ?? null,
  });
  if (!res.ok) return Response.json({ ok: false, error: res.error }, { status: 200 });
  await recordUsage(account.id, "orders");
  return Response.json({ ok: true, id: res.order.id });
}
