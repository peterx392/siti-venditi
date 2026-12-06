import { apiSubscriber, updateAccount } from "@/lib/account";

export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { company } = (await req.json().catch(() => ({}))) as { company?: string };
  await updateAccount(auth.account.id, { company: String(company ?? "").slice(0, 120) || null });
  return Response.json({ ok: true });
}
