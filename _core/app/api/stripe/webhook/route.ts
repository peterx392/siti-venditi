import type Stripe from "stripe";
import { updateAccount, type Account } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { get } from "@/lib/db";
import { periodEnd, stripe } from "@/lib/stripe";

/** Riceve gli eventi di Stripe e tiene aggiornato lo stato dell'abbonamento. */
export async function POST(req: Request) {
  const s = stripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!s || !secret) return new Response("Stripe non configurato", { status: 503 });

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = s.webhooks.constructEvent(raw, req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Firma non valida", { status: 400 });
  }

  async function sync(sub: Stripe.Subscription) {
    const accountId = sub.metadata?.account_id;
    const account = accountId
      ? await get<Account>("accounts", { id: accountId, product: appConfig.product })
      : await get<Account>("accounts", { stripe_subscription_id: sub.id, product: appConfig.product });
    if (!account) return;
    const plan = appConfig.plans.find((p) => p.id === sub.metadata?.plan)?.id ?? account.plan;
    await updateAccount(account.id, {
      plan,
      status: sub.status,
      stripe_subscription_id: sub.id,
      stripe_customer_id: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
      current_period_end: periodEnd(sub),
    });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const cs = event.data.object;
      if (cs.mode === "subscription" && cs.subscription) {
        const id = typeof cs.subscription === "string" ? cs.subscription : cs.subscription.id;
        await sync(await s.subscriptions.retrieve(id));
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await sync(event.data.object);
      break;
  }
  return Response.json({ received: true });
}
