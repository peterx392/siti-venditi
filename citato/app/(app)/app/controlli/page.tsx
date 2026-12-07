import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { StartRun } from "@/components/app/StartRun";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import { activeEngines, engineLabel, type Run } from "@/lib/monitor";

export const metadata = { title: "Controlli" };

export default async function Controlli() {
  const { account } = await requireSubscriber("/app/controlli");
  const runs = await select<Run>("ct_runs", { account_id: account.id }, { order: ["created_at", "desc"], limit: 60 });
  const running = runs.find((r) => r.status === "in_corso");
  return (
    <>
      <PageHead title="Controlli" intro="Ogni controllo pone le tue domande agli assistenti AI con ricerca web e registra chi viene consigliato." actions={<StartRun runningId={running?.id ?? null} unavailable={!activeEngines().length} />} />
      {runs.length === 0 ? (
        <div className="app-empty">
          <h2 className="h3">Nessun controllo</h2>
          <p>Avvia il primo: ci vogliono un paio di minuti, puoi restare su questa pagina.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="tbl tbl-cards">
            <thead>
              <tr><th>Data</th><th>Tipo</th><th>Assistenti</th><th className="num">Domande</th><th className="num">Punteggio</th></tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id}>
                  <td><Link className="cell-link" href={`/app/controlli/${r.id}`}>{new Date(r.created_at).toLocaleString("it-IT", { dateStyle: "medium", timeStyle: "short" })}</Link></td>
                  <td data-label="Tipo">{r.trigger === "mensile" ? "Automatico" : "Manuale"}</td>
                  <td data-label="Assistenti" className="small">{r.engines.map(engineLabel).join(", ")}</td>
                  <td data-label="Domande" className="num">{r.questions.length}</td>
                  <td data-label="Punteggio" className="num">{r.status === "fatto" ? <strong>{r.score}</strong> : <span className="badge badge-warn">In corso</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
