import { apiSubscriber, updateAccount } from "@/lib/account";
import { kitOf, NAP_KEYS } from "@/lib/kit";

/** Salva lo stato del Kit visibilità: voci fatte e dati dell'attività (in accounts.settings.kit). */
export async function PATCH(req: Request) {
  const auth = await apiSubscriber();
  if ("error" in auth) return auth.error;
  const { account } = auth;
  const b = (await req.json().catch(() => ({}))) as { toggle?: { id?: string; done?: boolean }; nap?: Record<string, unknown> };
  const kit = kitOf(account.settings);

  if (b.toggle?.id) {
    const id = String(b.toggle.id);
    if (!/^[\w:.\-]{2,120}$/.test(id)) return Response.json({ error: "Voce non valida." }, { status: 400 });
    const set = new Set(kit.done);
    if (b.toggle.done) set.add(id);
    else set.delete(id);
    kit.done = [...set].slice(-500);
  }
  if (b.nap && typeof b.nap === "object") {
    for (const k of NAP_KEYS) {
      const v = b.nap[k];
      if (typeof v === "string") kit.nap[k] = v.trim().slice(0, k === "hours" ? 240 : 300);
    }
  }
  await updateAccount(account.id, { settings: { ...(account.settings ?? {}), kit } });
  return Response.json({ ok: true, done: kit.done });
}
