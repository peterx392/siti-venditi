import { getOrCreateAccount, updateAccount } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { localMode } from "@/lib/db";
import { getSession } from "@/lib/session";
import { site } from "@/lib/site";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const absoluteUrl = (p: string) => new URL(p, req.url).toString();
  const session = await getSession();
  if (!session) return Response.redirect(absoluteUrl("/accedi?next=/abbonati"), 303);
  const form = await req.formData();
  const plan = appConfig.plans.find((p) => p.id === form.get("plan"));
  if (!plan) return Response.redirect(absoluteUrl("/abbonati"), 303);
  const account = await getOrCreateAccount(session);

  if (localMode()) {
    await updateAccount(account.id, {
      plan: plan.id,
      status: "active",
      current_period_end: new Date(Date.now() + 30 * 864e5).toISOString(),
    });
    return Response.redirect(absoluteUrl("/app?benvenuto=1"), 303);
  }

  const s = stripe();
  if (!s) return Response.redirect(absoluteUrl("/abbonati?errore=pagamenti"), 303);

  let customer = account.stripe_customer_id;
  if (!customer) {
    const c = await s.customers.create({
      email: session.email,
      metadata: { account_id: account.id, product: appConfig.product },
    });
    customer = c.id;
    await updateAccount(account.id, { stripe_customer_id: customer });
  }

  const checkout = await s.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: account.id,
    locale: "it",
    allow_promotion_codes: true,
    billing_address_collection: "required",
    tax_id_collection: { enabled: true },
    customer_update: { name: "auto", address: "auto" },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: plan.cents,
          recurring: { interval: "month" },
          tax_behavior: "exclusive",
          product_data: { name: `${site.name} ${plan.name}` },
        },
      },
    ],
    metadata: { account_id: account.id, plan: plan.id },
    subscription_data: { metadata: { account_id: account.id, plan: plan.id } },
    success_url: absoluteUrl("/app?benvenuto=1"),
    cancel_url: absoluteUrl("/abbonati"),
  });
  return Response.redirect(checkout.url ?? absoluteUrl("/abbonati"), 303);
}
