import { PageHead } from "@/components/app/AppShell";
import { ActionsList } from "@/components/app/ActionsList";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { Action } from "@/lib/monitor";

export const metadata = { title: "Piano d'azione" };

export default async function Azioni() {
  const { account } = await requireSubscriber("/app/azioni");
  const actions = await select<Action>("ct_actions", { account_id: account.id }, { order: ["created_at", "desc"] });
  return (
    <>
      <PageHead title="Piano d'azione" intro="Le cose concrete da fare per comparire di più. Ogni controllo aggiunge quelle nuove; spunta quelle fatte." />
      <ActionsList actions={actions.map((a) => ({ id: a.id, title: a.title, detail: a.detail, impact: a.impact, done: a.done }))} />
    </>
  );
}
