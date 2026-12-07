import { ArrowRight, Radar } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { StartRun } from "@/components/app/StartRun";
import { requireSubscriber } from "@/lib/account";
import { get, select } from "@/lib/db";
import { activeEngines, engineLabel, type Action, type Profile, type Run } from "@/lib/monitor";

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

  // Lettura dell'ultimo controllo: un numero dominante, poi il dettaglio per assistente.
  const generic = last ? last.results.filter((r) => !r.direct && !r.error) : [];
  const named = generic.filter((r) => r.mentioned).length;
  const delta = last && prev ? (last.score ?? 0) - (prev.score ?? 0) : null;
  const engines = last ? [...new Set(generic.map((r) => r.engine))] : [];
  const byEngine = engines.map((e) => {
    const rs = generic.filter((r) => r.engine === e);
    return { id: e, label: engineLabel(e), named: rs.filter((r) => r.mentioned).length, total: rs.length };
  });
  const day = (d: string) => new Date(d).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

  // Andamento: linea solo con almeno due controlli.
  const W = 560;
  const H = 150;
  const pts = history.map((h, i) => ({
    x: history.length > 1 ? 24 + (i * (W - 48)) / (history.length - 1) : W / 2,
    y: H - 20 - ((h.score ?? 0) / 100) * (H - 40),
    h,
  }));

  return (
    <>
      <PageHead title={profile.business} intro="Cosa dicono di te le AI quando un cliente chiede un consiglio." actions={<StartRun runningId={running?.id ?? null} unavailable={!activeEngines().length} />} />
      {benvenuto && <p className="alert alert-info">Abbonamento attivo. Avvia il primo controllo: ci vogliono un paio di minuti.</p>}
      {!last ? (
        <div className="app-empty">
          <h2 className="h3">Nessun controllo ancora</h2>
          <p>Avvia il primo controllo: poniamo le tue domande agli assistenti AI con ricerca web e vediamo chi consigliano.</p>
        </div>
      ) : (
        <>
          <section className="ct-lead" aria-labelledby="ct-score-title">
            <div className="ct-lead-main">
              <p className="ct-kicker">
                Ultimo controllo · {day(last.created_at)} · {last.trigger === "mensile" ? "automatico" : "manuale"}
              </p>
              <h2 id="ct-score-title" className="sr-only">
                Visibilità AI
              </h2>
              <p className="ct-score">
                <span className="ct-score-n">{last.score}</span>
                <span className="ct-score-of">/100</span>
                <span className="ct-score-delta">
                  {delta === null ? "primo controllo" : `${delta >= 0 ? "+" : ""}${delta} dal precedente`}
                </span>
              </p>
              <p className="ct-verdict">
                Gli assistenti ti nominano in{" "}
                <em>
                  {named} risposte su {generic.length}
                </em>{" "}
                alle domande che non contengono il tuo nome.
              </p>
              <ul className="ct-breakdown" aria-label="Come si compone il punteggio">
                {last.breakdown.map((b) => (
                  <li key={b.label}>
                    <span>{b.label}</span>
                    <span className="ct-meter" aria-hidden="true">
                      <span style={{ width: `${Math.round(b.value * 100)}%` }} />
                    </span>
                    <span className="tabular">{Math.round(b.value * 100)}%</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="ct-lead-side">
              <p className="ct-kicker">Assistente per assistente</p>
              <ul className="ct-engines">
                {byEngine.map((e) => (
                  <li key={e.id}>
                    <span className="ct-engine-name">{e.label}</span>
                    <span className="ct-dots" aria-hidden="true">
                      {Array.from({ length: e.total }, (_, i) => (
                        <i key={i} className={i < e.named ? "is-yes" : ""} />
                      ))}
                    </span>
                    <span className="tabular">
                      {e.named}/{e.total}
                    </span>
                  </li>
                ))}
              </ul>
              <Link href={`/app/controlli/${last.id}`} className="ct-link">
                Leggi le risposte e le fonti <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <div className="ct-grid">
            <section className="ct-card" aria-labelledby="ct-trend">
              <div className="ct-card-head">
                <h2 id="ct-trend">Andamento</h2>
                <span className="ct-kicker">
                  Prossimo controllo automatico:{" "}
                  {profile.next_run_at ? new Date(profile.next_run_at).toLocaleDateString("it-IT", { day: "numeric", month: "long" }) : "—"}
                </span>
              </div>
              {history.length < 2 ? (
                <p className="ct-note">
                  Questo è il primo punto della tua serie. Le risposte delle AI cambiano di mese in mese: dal prossimo controllo qui vedrai se stai
                  salendo o scendendo.
                </p>
              ) : (
                <svg className="ct-chart" viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label={`Punteggi: ${history.map((h) => h.score).join(", ")}`}>
                  {[0, 50, 100].map((v) => (
                    <line key={v} x1="0" x2={W} y1={H - 20 - (v / 100) * (H - 40)} y2={H - 20 - (v / 100) * (H - 40)} className="ct-grid-line" />
                  ))}
                  <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} className="ct-line" />
                  {pts.map((p) => (
                    <g key={p.h.id}>
                      <circle cx={p.x} cy={p.y} r="4" className="ct-dot" />
                      <text x={p.x} y={p.y - 12} textAnchor="middle" className="ct-chart-v">
                        {p.h.score}
                      </text>
                      <text x={p.x} y={H + 16} textAnchor="middle" className="ct-chart-d">
                        {new Date(p.h.created_at).toLocaleDateString("it-IT", { day: "2-digit", month: "short" })}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              {last.summary && <p className="ct-note">{last.summary}</p>}
            </section>

            <section className="ct-card" aria-labelledby="ct-comp">
              <div className="ct-card-head">
                <h2 id="ct-comp">Chi consigliano al posto tuo</h2>
              </div>
              {last.competitors.length ? (
                <ol className="ct-rank">
                  {last.competitors.slice(0, 5).map((c, i) => (
                    <li key={c.name}>
                      <span className="ct-rank-n">{i + 1}</span>
                      <span>{c.name}</span>
                      <span className="tabular">{c.count}×</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="ct-note">Nessun concorrente ricorrente in questo controllo.</p>
              )}
              <div className="ct-card-head" style={{ marginTop: 28 }}>
                <h2>Fonti più usate dalle AI</h2>
              </div>
              {last.sources.length ? (
                <ol className="ct-rank">
                  {last.sources.slice(0, 5).map((s, i) => (
                    <li key={s.domain}>
                      <span className="ct-rank-n">{i + 1}</span>
                      <span>{s.domain}</span>
                      <span className="tabular">{s.count}×</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="ct-note">Nessuna fonte citata.</p>
              )}
            </section>
          </div>

          <section className="ct-card ct-todo" aria-labelledby="ct-todo">
            <div className="ct-card-head">
              <h2 id="ct-todo">Le prossime cose da fare</h2>
              <Link href="/app/azioni" className="ct-link">
                Tutto il piano ({actions.length}) <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            {actions.length ? (
              <ol className="ct-actions">
                {actions.slice(0, 3).map((a, i) => (
                  <li key={a.id}>
                    <span className="ct-rank-n">{i + 1}</span>
                    <span className="ct-action-t">{a.title}</span>
                    <span className={`ct-impact ${a.impact === "alto" ? "is-high" : ""}`}>impatto {a.impact ?? "medio"}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="ct-note">Hai fatto tutto quello che c&apos;era in piano. Il prossimo controllo aggiunge le azioni nuove.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}
