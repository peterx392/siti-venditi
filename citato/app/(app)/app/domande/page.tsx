import { PageHead } from "@/components/app/AppShell";
import { QuestionsManager } from "@/components/app/QuestionsManager";
import { planOf, requireSubscriber } from "@/lib/account";
import { get, select } from "@/lib/db";
import { StartRun } from "@/components/app/StartRun";
import { activeEngines, type Profile, type Question, type Run } from "@/lib/monitor";

export const metadata = { title: "Domande" };

export default async function Domande() {
  const { account } = await requireSubscriber("/app/domande");
  const [questions, profile, runs] = await Promise.all([
    select<Question>("ct_questions", { account_id: account.id }, { order: ["created_at", "asc"] }),
    get<Profile>("ct_profiles", { account_id: account.id }),
    select<Run>("ct_runs", { account_id: account.id }, { order: ["created_at", "desc"], limit: 12 }),
  ]);
  const running = runs.find((r) => r.status === "in_corso");
  const firstCheck = !!profile && questions.some((q) => q.active) && !runs.some((r) => r.status === "fatto");
  return (
    <>
      <PageHead title="Domande" intro="Le domande che i tuoi clienti fanno alle AI. Più sono realistiche, più il controllo dice il vero." />
      {firstCheck && (
        <div className="card row-actions" style={{ justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ flex: "1 1 320px" }}>
            <h2 className="h3" style={{ margin: 0 }}>Pronto per il primo controllo</h2>
            <p className="small muted" style={{ margin: "4px 0 0" }}>
              Controlla le domande qui sotto (togli la spunta a quelle che non ti servono), poi avvia: ci vogliono un paio di minuti e puoi restare su questa pagina.
            </p>
          </div>
          <StartRun runningId={running?.id ?? null} label="Avvia il primo controllo" unavailable={!activeEngines().length} />
        </div>
      )}
      <QuestionsManager questions={questions} cap={planOf(account)?.caps.questions ?? 15} hasProfile={!!profile} business={profile?.business ?? ""} />
    </>
  );
}
