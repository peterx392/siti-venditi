import { randomBytes } from "node:crypto";
import { apiSubscriber, updateAccount } from "@/lib/account";

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const b = (await req.json().catch(() => ({}))) as { minutes?: number; newInboundKey?: boolean };
  const settings = { ...(account.settings ?? {}) } as Record<string, unknown>;
  if (typeof b.minutes === "number" && b.minutes > 0 && b.minutes < 120) settings.minutes_per_order = Math.round(b.minutes);
  if (b.newInboundKey) settings.inbound_key = randomBytes(18).toString("base64url");
  await updateAccount(account.id, { settings });
  return Response.json({ ok: true, settings });
}
