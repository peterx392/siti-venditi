import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/app/AppShell";
import { PrintButton } from "@/components/app/PrintButton";
import { StartRun } from "@/components/app/StartRun";
import { requireSubscriber } from "@/lib/account";
import { get } from "@/lib/db";
import { engineLabel, type Profile, type Run } from "@/lib/monitor";

export const metadata = { title: "Report" };

const TONE: Record<string, string> = { positivo: "badge-ok", neutro: "badge-neutral", negativo: "badge-err", assente: "badge-neutral" };

export default async function Report({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { account } = await requireSubscriber(`/app/controlli/${id}`);
  const run = await get<Run>("ct_runs", { id, account_id: account.id });
  if (!run) notFound();
  const profile = await get<Profile>("ct_profiles", { account_id: account.id });
  if (run.status === "in_corso") {
    return (
      <>
        <PageHead title="Controllo in corso" intro="Resta su questa pagina: il report compare appena finito." />
        <StartRun runningId={run.id} />
      </>
    );
  }
  const questions = [...new Set(run.results.map((r) => r.question))];
  return (
    <>
      <PageHead
        title={`Report · ${new Date(run.created_at).toLocaleDateString("it-IT", { dateStyle: "long" })}`}
        intro={`${profile?.business ?? ""} · assistenti: ${run.engines.map(engineLabel).join(", ")} · ${run.trigger === "mensile" ? "controllo automatico" : "controllo manuale"}`}
        actions={<PrintButton />}
      />
      <div className="app-grid-main">
        <section className="card">
          <div className="report-score">
            <p className="kpi-value" style={{ fontSize: "3.4rem" }}>{run.score}<span className="small muted">/100</span></p>
            <p className="small muted">Visibilità AI</p>
          </div>
          {run.summary && <p>{run.summary}</p>}
          <ul className="usage-list mt-24">
            {run.breakdown.map((b) => (
              <li key={b.label}><span>{b.label} <span className="muted">(peso {b.weight})</span></span><span className="tabular">{Math.round(b.value * 100)}%</span></li>
            ))}
          </ul>
          <p className="field-hint mt-24">Le domande che contengono il tuo nome non entrano nel punteggio di presenza: servono a misurare il tono.</p>
        </section>
        <aside className="stack">
          <section className="card">
            <h2 className="h3" style={{ marginTop: 0 }}>Concorrenti nominati</h2>
            {run.competitors.length ? (
              <ol className="rank-list">{run.competitors.map((c) => <li key={c.name}><span>{c.name}</span><span className="muted">{c.count}×</span></li>)}</ol>
            ) : <p className="small muted">Nessuno.</p>}
          </section>
          <section className="card">
            <h2 className="h3" style={{ marginTop: 0 }}>Fonti usate dalle AI</h2>
            <ol className="rank-list">{run.sources.map((s) => <li key={s.domain}><span>{s.domain}</span><span className="muted">{s.count}×</span></li>)}</ol>
            <p className="field-hint mt-24">Essere presenti e aggiornati su queste fonti è il modo più diretto per entrare nelle risposte.</p>
          </section>
          {run.tech && (
            <section className="card">
              <h2 className="h3" style={{ marginTop: 0 }}>Sito · {run.tech.score}/100</h2>
              <p className="field-hint">
                <Link href="/app/kit?area=sito">Ricontrolla il sito dopo le modifiche</Link>
              </p>
              <ul className="list-plain small">
                {run.tech.checks.map((c) => (
                  <li key={c.id}>
                    <span className={`badge ${c.ok ? "badge-ok" : "badge-warn"}`}>{c.ok ? "OK" : "Da sistemare"}</span> {c.label}
                    <div className="field-hint">{c.detail}</div>
                    {!c.ok && c.fix && <div className="small mt-4">Come sistemare: {c.fix}</div>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <h2 className="h3 mt-48">Domanda per domanda</h2>
      <div className="stack">
        {questions.map((q) => (
          <section key={q} className="card">
            <p className="check-title">&ldquo;{q}&rdquo;</p>
            <div className="stack-sm mt-24">
              {run.results.filter((r) => r.question === q).map((r) => (
                <details key={r.engine} className="engine-answer">
                  <summary>
                    <strong>{engineLabel(r.engine)}</strong>
                    {r.error ? <span className="badge badge-neutral">{r.error}</span> : r.mentioned ? <span className="badge badge-ok">Ti nomina{r.position ? ` · ${r.position}° posto` : ""}</span> : <span className="badge badge-warn">Non ti nomina</span>}
                    {r.tone && r.tone !== "assente" && <span className={`badge ${TONE[r.tone]}`}>tono {r.tone}</span>}
                    {r.siteCited && <span className="badge badge-ok">tuo sito citato</span>}
                    {r.competitors?.length ? <span className="small muted">Consiglia: {r.competitors.slice(0, 3).join(", ")}</span> : null}
                  </summary>
                  <p className="answer-text">{r.text || "—"}</p>
                  {r.sources.length > 0 && (
                    <p className="field-hint">Fonti: {r.sources.slice(0, 5).map((s, i) => <span key={s.url}>{i ? " · " : ""}<a href={s.url} target="_blank" rel="noreferrer nofollow">{s.title.slice(0, 50)}</a></span>)}</p>
                  )}
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
