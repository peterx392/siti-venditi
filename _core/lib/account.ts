import { redirect } from "next/navigation";
import { cache } from "react";
import { appConfig, type AppPlan } from "./app-config";
import { count, get, insert, update } from "./db";
import { getSession, type Session } from "./session";

export type Account = {
  id: string;
  product: string;
  user_id: string;
  email: string;
  company: string | null;
  plan: string | null;
  status: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  current_period_end: string | null;
  settings: Record<string, unknown> | null;
  created_at: string;
};

const ACTIVE = ["active", "trialing", "past_due"];

export function isActive(a: Account | null): boolean {
  return !!a && ACTIVE.includes(a.status);
}

export function planOf(a: Account | null): AppPlan | undefined {
  return appConfig.plans.find((p) => p.id === a?.plan);
}

export const findAccount = cache(async (uid: string): Promise<Account | null> => {
  return get<Account>("accounts", { product: appConfig.product, user_id: uid });
});

export async function getOrCreateAccount(s: Session): Promise<Account> {
  const found = await findAccount(s.uid);
  if (found) return found;
  const [created] = await insert<Account>("accounts", {
    product: appConfig.product,
    user_id: s.uid,
    email: s.email,
    status: "none",
    settings: {},
  });
  return created;
}

export async function updateAccount(id: string, patch: Partial<Account>) {
  const [a] = await update<Account>("accounts", { id }, patch as Record<string, unknown>);
  return a;
}

/** Per le pagine dell'app: accesso solo con sessione valida e abbonamento attivo. */
export async function requireSubscriber(next = "/app"): Promise<{ session: Session; account: Account }> {
  const session = await getSession();
  if (!session) redirect(`/accedi?next=${encodeURIComponent(next)}`);
  const account = await getOrCreateAccount(session);
  if (!isActive(account)) redirect("/abbonati");
  return { session, account };
}

/** Per le API dell'app: restituisce l'account o una risposta di errore pronta. */
export async function apiSubscriber(): Promise<{ account: Account } | { error: Response }> {
  const session = await getSession();
  if (!session) return { error: Response.json({ error: "Accedi di nuovo." }, { status: 401 }) };
  const account = await findAccount(session.uid);
  if (!isActive(account)) return { error: Response.json({ error: "Serve un abbonamento attivo." }, { status: 402 }) };
  return { account: account as Account };
}

function monthStart(): string {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
}

export async function usage(accountId: string, kind: string): Promise<number> {
  return count("usage_events", { account_id: accountId, kind }, { gte: ["created_at", monthStart()] });
}

export async function recordUsage(accountId: string, kind: string, n = 1) {
  await insert(
    "usage_events",
    Array.from({ length: n }, () => ({ account_id: accountId, kind })),
  );
}

/** Controlla il limite mensile del piano per un tipo di utilizzo. */
export async function checkLimit(a: Account, kind: string): Promise<{ ok: boolean; used: number; limit: number }> {
  const limit = planOf(a)?.limits[kind] ?? 0;
  const used = await usage(a.id, kind);
  return { ok: used < limit, used, limit };
}
