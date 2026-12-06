import { PageHead } from "@/components/app/AppShell";
import { QuestionsManager } from "@/components/app/QuestionsManager";
import { planOf, requireSubscriber } from "@/lib/account";
import { get, select } from "@/lib/db";
import type { Profile, Question } from "@/lib/monitor";

export const metadata = { title: "Domande" };

export default async function Domande() {
  const { account } = await requireSubscriber("/app/domande");
  const [questions, profile] = await Promise.all([
    select<Question>("ct_questions", { account_id: account.id }, { order: ["created_at", "asc"] }),
    get<Profile>("ct_profiles", { account_id: account.id }),
  ]);
  return (
    <>
      <PageHead title="Domande" intro="Le domande che i tuoi clienti fanno alle AI. Più sono realistiche, più il controllo dice il vero." />
      <QuestionsManager questions={questions} cap={planOf(account)?.caps.questions ?? 15} hasProfile={!!profile} business={profile?.business ?? ""} />
    </>
  );
}
