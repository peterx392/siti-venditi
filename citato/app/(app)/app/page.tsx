import { ArrowRight, Radar } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { StartRun } from "@/components/app/StartRun";
import { requireSubscriber } from "@/lib/account";
import { get, select } from "@/lib/db";
import type { Action, Profile, Run } from "@/lib/monitor";

export const metadata = { title: "Panoramica" };

export default async function Panoramica({ searchParams }: { searchParams: Promise<{ benvenuto?: string }> }) {
  const { account } = await requireSubscriber("/app");
  const { benvenuto } = await searchParams;
  const profile = await get<Profile>("ct_profiles", { account_id: account.id });
  const [runs, actions] = await Promise.all([
    select<Run>("ct_runs", { account_id: account.id }, { order: ["created_at", "desc"], limit: 12 }),
    select<Action>("ct_actions", { account_id: account.id, done: false }, { order: ["created_at", "desc"] }),
  ]);
  const done = runs.filter((r) => r.status === "fatto");
  const last = done[0];
  const prev = done[1];
  const running = runs.find((r) => r.status === "in_corso");
  const history = [...done].reverse().slice(-8);

  if (!profile) {
    return (
      <>
        <PageHead title="Benvenuto in Citato" intro="Tre informazioni sulla tua attività e partiamo." />
        <div className="app-empty">
          <Radar size={28} aria-hidden="true" />
          <h2 className="h3">Dicci chi sei</h2>
          <p>Nome, settore, città e sito. Prepariamo le domande che fanno i tuoi clienti alle AI e facciamo il primo controllo.</p>
          <Link href="/app/profilo" className="btn btn-primary">Completa il profilo <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead title={profile.business} intro="Cosa dicono di te le AI quando un cliente chiede un consiglio." actions={<StartRun runningId={running?.id ?? null} />} />
      {benvenuto && <p className="alert alert-info">Abbonamento attivo. Avvia il primo controllo: ci vogliono un paio di minuti.</p>}
      {!last ? (
        <div className="app-empty">
          <h2 className="h3">Nessun controllo ancora</h2>
          <p>Avvia il primo controllo: poniamo le tue domande agli assistenti AI con ricerca web e vediamo chi consigliano.</p>
        </div>
      ) : (
        <>
          <div className="kpis">
            <div className="kpi">
              <p className="kpi-label">Visibilità AI</p>
              <p className="kpi-value">{last.score}<span className="small muted">/100</span></p>
              <p className="kpi-note">{prev ? `${(last.score ?? 0) - (prev.score ?? 0) >= 0 ? "+" : ""}${(last.score ?? 0) - (prev.score ?? 0)} dal controllo precedente` : "Primo controllo"}</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Risposte che ti nominano</p>
              <p className="kpi-value">{last.results.filter((r) => r.mentioned && !r.direct).length}<span className="small muted">/{last.results.filter((r) => !r.direct).length}</span></p>
              <p className="kpi-note">Domande generiche, senza il tuo nome</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Azioni da fare</p>
              <p className="kpi-value">{actions.length}</p>
              <p className="kpi-note"><Link href="/app/azioni">Apri il piano</Link></p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Prossimo controllo automatico</p>
              <p className="kpi-value" style={{ fontSize: "1.4rem" }}>{profile.next_run_at ? new Date(profile.next_run_at).toLocaleDateString("it-IT", { day: "numeric", month: "long" }) : "—"}</p>
            </div>
          </div>
          <div className="app-grid-main">
            <section className="card">
              <div className="row-actions" style={{ justifyContent: "space-between" }}>
                <h2 className="h3" style={{ margin: 0 }}>Andamento</h2>
                <Link href={`/app/controlli/${last.id}`} className="link-arrow small">Ultimo report</Link>
              </div>
              <div className="bar-chart" role="img" aria-label={`Punteggi: ${history.map((h) => h.score).join(", ")}`}>
                {history.map((h) => (
                  <div className="bar" key={h.id}>
                    <span style={{ height: `${Math.max(h.score ?? 0, 2)}%` }} />
                    {new Date(h.created_at).toLocaleDateString("it-IT", { day: "2-digit", month: "short" })}
                  </div>
                ))}
              </div>
              {last.summary && <p className="small mt-24">{last.summary}</p>}
            </section>
            <section className="card stack-sm">
              <h2 className="h3" style={{ margin: 0 }}>Chi consigliano al posto tuo</h2>
              {last.competitors.length ? (
                <ol className="rank-list">
                  {last.competitors.slice(0, 5).map((c) => (
                    <li key={c.name}><span>{c.name}</span><span className="muted tabular">{c.count}×</span></li>
                  ))}
                </ol>
              ) : (
                <p className="small muted">Nessun concorrente ricorrente.</p>
              )}
              <h2 className="h3" style={{ margin: "16px 0 0" }}>Fonti più usate dalle AI</h2>
              <ol className="rank-list">
                {last.sources.slice(0, 5).map((s) => (
                  <li key={s.domain}><span>{s.domain}</span><span className="muted tabular">{s.count}×</span></li>
                ))}
              </ol>
            </section>
          </div>
          {actions.length > 0 && (
            <section className="card mt-24">
              <h2 className="h3" style={{ marginTop: 0 }}>Le prossime 3 cose da fare</h2>
              <ul className="list-plain">
                {actions.slice(0, 3).map((a) => (
                  <li key={a.id} className="check-row">
                    <span className={`badge ${a.impact === "alto" ? "badge-ok" : "badge-neutral"}`}>{a.impact ?? "medio"}</span>
                    <div><p className="check-title">{a.title}</p></div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
