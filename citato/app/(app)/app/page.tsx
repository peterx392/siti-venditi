import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { SetupGuide, type SetupStep } from "@/components/app/SetupGuide";
import { StartRun } from "@/components/app/StartRun";
import { TrackOnce } from "@/components/app/Track";
import { requireSubscriber } from "@/lib/account";
import { count, get, select } from "@/lib/db";
import { kitOf, progress } from "@/lib/kit";
import { activeEngines, engineLabel, type Action, type Profile, type Result, type Run } from "@/lib/monitor";

export const metadata = { title: "Panoramica" };

/**
 * Cosa è cambiato tra due controlli (leva fidelizzazione, E7 in docs/crescita.md): risposte in cui ora sei nominato
 * e prima no (e viceversa), concorrenti nuovi o spariti. Solo domande senza il tuo nome, stessa coppia domanda/assistente.
 */
function changes(last: Run, prev: Run) {
  const key = (r: Result) => `${r.engine}\u0000${r.question}`;
  const before = new Map(prev.results.filter((r) => !r.direct && !r.error).map((r) => [key(r), r]));
  const gained: Result[] = [];
  const lost: Result[] = [];
  let compared = 0;
  for (const r of last.results) {
    if (r.direct || r.error) continue;
    const b = before.get(key(r));
    if (!b) continue;
    compared += 1;
    if (r.mentioned && !b.mentioned) gained.push(r);
    if (!r.mentioned && b.mentioned) lost.push(r);
  }
  const names = (run: Run) => new Set(run.competitors.slice(0, 8).map((c) => c.name.toLowerCase()));
  const was = names(prev);
  const now = names(last);
  return {
    compared,
    gained,
    lost,
    newComp: last.competitors.slice(0, 8).filter((c) => !was.has(c.name.toLowerCase())).map((c) => c.name),
    goneComp: prev.competitors.slice(0, 8).filter((c) => !now.has(c.name.toLowerCase())).map((c) => c.name),
  };
}

export default async function Panoramica({ searchParams }: { searchParams: Promise<{ benvenuto?: string }> }) {
  const { account } = await requireSubscriber("/app");
  const { benvenuto } = await searchParams;
  const profile = await get<Profile>("ct_profiles", { account_id: account.id });
  const [runs, actions, questionsCount, actionsDone] = await Promise.all([
    select<Run>("ct_runs", { account_id: account.id }, { order: ["created_at", "desc"], limit: 12 }),
    select<Action>("ct_actions", { account_id: account.id, done: false }, { order: ["created_at", "desc"] }),
    count("ct_questions", { account_id: account.id, active: true }),
    count("ct_actions", { account_id: account.id, done: true }),
  ]);
  const done = runs.filter((r) => r.status === "fatto");
  const last = done[0];
  const prev = done[1];
  const running = runs.find((r) => r.status === "in_corso");
  const history = [...done].reverse().slice(-8);
  const unavailable = !activeEngines().length;

  // Primi passi (come in Inordine e Dichiaro): ogni passo si segna da solo dai dati dell'account.
  const steps: SetupStep[] = [
    {
      title: "Dicci chi sei",
      done: !!profile,
      body: <p>Nome, settore, città e sito. Servono a capire quando le AI parlano di te e a preparare le domande che fanno i tuoi clienti.</p>,
      actions: (
        <Link href="/app/profilo" className="btn btn-primary">
          Completa il profilo <ArrowRight size={18} aria-hidden="true" />
        </Link>
      ),
    },
    {
      title: "Scegli le domande dei tuoi clienti",
      done: !!profile && questionsCount > 0,
      body: (
        <p>
          Le prepariamo noi dal profilo: sono le frasi che un cliente scrive a ChatGPT o a Claude quando cerca qualcuno come te. Togli quelle che non ti
          somigliano e aggiungi le tue.
        </p>
      ),
      actions: (
        <Link href="/app/domande" className="btn btn-primary">
          Apri le domande
        </Link>
      ),
    },
    {
      title: "Avvia il primo controllo",
      done: done.length > 0,
      body: (
        <p>
          Poniamo ogni domanda agli assistenti AI con ricerca web e guardiamo chi consigliano, in che ordine e con quali fonti. Ci vogliono un paio di
          minuti; puoi restare su questa pagina.
        </p>
      ),
      actions: <StartRun runningId={running?.id ?? null} label="Avvia il primo controllo" unavailable={unavailable} />,
    },
    {
      title: "Fai la prima azione del piano",
      done: actionsDone > 0,
      body: (
        <p>
          Dopo il controllo trovi 5-8 azioni concrete, in ordine di impatto: una scheda da completare, una pagina da scrivere, una fonte da curare. Segna
          &laquo;fatto&raquo; quando la chiudi: il controllo del mese dopo misura se è servita.
        </p>
      ),
      actions: (
        <Link href="/app/azioni" className="btn btn-primary">
          Apri il piano d&apos;azione
        </Link>
      ),
    },
  ];
  const guide = <SetupGuide key={steps.map((st) => (st.done ? 1 : 0)).join("")} steps={steps} />;
  const events = (
    <>
      {benvenuto && <TrackOnce event="abbonamento_attivo" props={{ prodotto: "citato", piano: account.plan }} once={`attivo:${account.id}`} />}
      {/* Primo valore = primo controllo completato (attivazione, docs/crescita.md). */}
      {last && <TrackOnce event="primo_valore" props={{ prodotto: "citato" }} once={`valore:${account.id}`} />}
    </>
  );

  if (!profile) {
    return (
      <>
        <PageHead title="Benvenuto in Citato" intro="Quattro passi e sai cosa dicono di te le AI quando un cliente chiede un consiglio." />
        {benvenuto && <p className="alert alert-info">Abbonamento attivo. Parti dal profilo: il primo controllo arriva in pochi minuti.</p>}
        {events}
        {guide}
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
  const diff = last && prev ? changes(last, prev) : null;
  const prevDay = prev ? day(prev.created_at) : "";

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
      <PageHead
        title={profile.business}
        intro="Cosa dicono di te le AI quando un cliente chiede un consiglio."
        actions={last ? <StartRun runningId={running?.id ?? null} unavailable={unavailable} /> : undefined}
      />
      {benvenuto && <p className="alert alert-info">Abbonamento attivo. Avvia il primo controllo: ci vogliono un paio di minuti.</p>}
      {events}
      {guide}
      <KitCard kit={progress(profile.kind, profile.sector, kitOf(account.settings).done)} />
      {!last ? null : (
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

          {diff && (
            <section className="ct-card ct-diff" aria-labelledby="ct-diff">
              <div className="ct-card-head">
                <h2 id="ct-diff">Cosa è cambiato dal {prevDay}</h2>
                <span className="ct-kicker">{diff.compared} risposte confrontate, stessa domanda e stesso assistente</span>
              </div>
              {diff.gained.length + diff.lost.length + diff.newComp.length + diff.goneComp.length === 0 ? (
                <p className="ct-note">
                  Nessuna differenza tra i due controlli: gli assistenti ti nominano nelle stesse risposte e consigliano gli stessi concorrenti.
                </p>
              ) : (
                <div className="ct-diff-grid">
                  <div>
                    <p className="ct-diff-k is-yes">Ora ti nominano · {diff.gained.length}</p>
                    {diff.gained.length ? (
                      <ul className="ct-diff-list">
                        {diff.gained.slice(0, 4).map((r) => (
                          <li key={r.engine + r.question}>
                            <span className="ct-engine-name">{engineLabel(r.engine)}</span> &laquo;{r.question}&raquo;
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ct-note">Nessuna risposta nuova.</p>
                    )}
                  </div>
                  <div>
                    <p className="ct-diff-k is-no">Non ti nominano più · {diff.lost.length}</p>
                    {diff.lost.length ? (
                      <ul className="ct-diff-list">
                        {diff.lost.slice(0, 4).map((r) => (
                          <li key={r.engine + r.question}>
                            <span className="ct-engine-name">{engineLabel(r.engine)}</span> &laquo;{r.question}&raquo;
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ct-note">Nessuna risposta persa.</p>
                    )}
                  </div>
                  <div>
                    <p className="ct-diff-k">Concorrenti</p>
                    <p className="ct-note">
                      {diff.newComp.length ? <>Nuovi tra i più citati: {diff.newComp.join(", ")}. </> : null}
                      {diff.goneComp.length ? <>Usciti: {diff.goneComp.join(", ")}.</> : null}
                      {!diff.newComp.length && !diff.goneComp.length ? "Gli stessi del controllo precedente." : null}
                    </p>
                  </div>
                </div>
              )}
              <p className="ct-note ct-diff-foot">
                Le risposte delle AI cambiano anche da sole da un mese all&apos;altro: una differenza su una risposta è un segnale, una tendenza su più
                controlli è un risultato.
              </p>
            </section>
          )}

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

/** Avanzamento del Kit visibilità: i compiti che non dipendono dal controllo mensile. */
function KitCard({ kit }: { kit: ReturnType<typeof progress> }) {
  const pct = kit.total ? Math.round((kit.done / kit.total) * 100) : 0;
  return (
    <section className="kit-progress" aria-labelledby="kit-card-t">
      <div>
        <p className="ct-kicker" id="kit-card-t">
          Kit visibilità
        </p>
        <p className="kit-progress-n">
          <span className="tabular">{kit.done}</span>
          <span className="muted"> di {kit.total} fatti</span>
        </p>
        <div className="meter-bar">
          <span style={{ width: `${pct}%` }} />
        </div>
        <Link href="/app/kit" className="btn btn-secondary btn-sm mt-24">
          Apri il kit <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {kit.next.length > 0 && (
        <div>
          <p className="ct-kicker">Da fare per primi: scheda Google, recensioni, social e sito</p>
          <ol className="kit-next">
            {kit.next.map((i) => (
              <li key={i.id}>
                <Link href={`/app/kit?area=${i.area}`}>{i.title}</Link>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
