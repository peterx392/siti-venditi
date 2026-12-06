import { findAccount } from "@/lib/account";
import { getSession } from "@/lib/session";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const absoluteUrl = (p: string) => new URL(p, req.url).toString();
  const session = await getSession();
  if (!session) return Response.redirect(absoluteUrl("/accedi"), 303);
  const account = await findAccount(session.uid);
  const s = stripe();
  if (!s || !account?.stripe_customer_id) return Response.redirect(absoluteUrl("/app/impostazioni?errore=portale"), 303);
  const portal = await s.billingPortal.sessions.create({
    customer: account.stripe_customer_id,
    return_url: absoluteUrl("/app/impostazioni"),
  });
  return Response.redirect(portal.url, 303);
}
