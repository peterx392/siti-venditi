import { ArrowRight, FileSearch } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { planOf, requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { Article, RequestRow } from "@/lib/fascicolo";
import { KNOWLEDGE_DATE } from "@/lib/ppwr";

export const metadata = { title: "Panoramica" };

const DATES = [
  { when: "12 agosto 2026", what: "Il PPWR si applica: dichiarazione UE e documentazione tecnica per ogni imballaggio." },
  { when: "9 dicembre 2026", what: "Scadenza della delega per il decreto italiano sulle sanzioni (legge 36/2026, art. 14): verifica in Gazzetta Ufficiale." },
  { when: "12 febbraio 2027", what: "Gli Stati membri notificano le sanzioni alla Commissione." },
  { when: "12 agosto 2028", what: "Etichettatura armonizzata UE obbligatoria." },
];

export default async function Panoramica({ searchParams }: { searchParams: Promise<{ benvenuto?: string }> }) {
  const { account } = await requireSubscriber("/app");
  const { benvenuto } = await searchParams;
  const plan = planOf(account);
  const [articles, requests] = await Promise.all([
    select<Article>("dc_articles", { account_id: account.id }, { limit: 5000 }),
    select<RequestRow>("dc_requests", { account_id: account.id }),
  ]);
  const avg = articles.length ? Math.round(articles.reduce((n, a) => n + a.completeness, 0) / articles.length) : 0;
  const withGaps = articles.filter((a) => a.completeness < 100);
  const open = requests.filter((r) => r.status === "inviata");
  const late = open.filter((r) => r.sent_at && Date.now() - new Date(r.sent_at).getTime() > 10 * 864e5);
  const drafts = requests.filter((r) => r.status === "bozza");
  const worst = [...withGaps].sort((a, b) => a.completeness - b.completeness).slice(0, 6);

  return (
    <>
      <PageHead
        title="Panoramica"
        intro="Quanto è pronto il tuo archivio PPWR, cosa manca e chi deve rispondere."
        actions={
          <Link href="/app/analizza" className="btn btn-primary">
            <FileSearch size={18} aria-hidden="true" /> Analizza una scheda
          </Link>
        }
      />
      {benvenuto && <p className="alert alert-info">Abbonamento attivo. Parti caricando la scheda tecnica di un articolo che vendi spesso.</p>}

      {articles.length === 0 ? (
        <div className="app-empty">
          <FileSearch size={28} aria-hidden="true" />
          <h2 className="h3">Il primo fascicolo in due minuti</h2>
          <p>Carica la scheda tecnica di un imballaggio (PDF o foto). Dichiaro legge componenti e documenti, segna cosa manca e prepara la richiesta al fornitore.</p>
          <div className="row-actions">
            <Link href="/app/analizza" className="btn btn-primary">Analizza una scheda <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/app/articoli" className="btn btn-ghost">Oppure importa l&apos;elenco articoli</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="kpis">
            <div className="kpi">
              <p className="kpi-label">Archivio pronto</p>
              <p className="kpi-value">{avg}%</p>
              <div className="meter-bar mt-4"><span style={{ width: `${avg}%` }} /></div>
            </div>
            <div className="kpi">
              <p className="kpi-label">Articoli con vuoti</p>
              <p className="kpi-value">{withGaps.length}</p>
              <p className="kpi-note">su {articles.length} · piano fino a {plan?.caps.articles}</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Richieste in attesa</p>
              <p className="kpi-value">{open.length}</p>
              <p className="kpi-note">{late.length ? `${late.length} da sollecitare` : "Nessun ritardo"}</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Bozze da mandare</p>
              <p className="kpi-value">{drafts.length}</p>
              <p className="kpi-note">{drafts.length ? <Link href="/app/fornitori">Apri le richieste</Link> : "—"}</p>
            </div>
          </div>
          <div className="app-grid-main">
            <section className="card">
              <h2 className="h3" style={{ marginTop: 0 }}>Da completare per primi</h2>
              {worst.length === 0 ? (
                <p className="muted small">Tutti i fascicoli sono completi.</p>
              ) : (
                <ul className="list-plain">
                  {worst.map((a) => (
                    <li key={a.id} className="check-row">
                      <div style={{ flex: 1 }}>
                        <Link className="check-title" href={`/app/articoli/${a.id}`}>{a.code} · {a.name}</Link>
                        <p className="small muted" style={{ margin: 0 }}>
                          {a.checklist.filter((c) => c.status === "mancante").map((c) => c.label).slice(0, 3).join(" · ") || "Voci da verificare"}
                        </p>
                      </div>
                      <span className="tabular small">{a.completeness}%</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="card">
              <h2 className="h3" style={{ marginTop: 0 }}>Date da ricordare</h2>
              <ul className="list-plain small">
                {DATES.map((d) => (
                  <li key={d.when}>
                    <strong>{d.when}</strong>
                    <br />
                    <span className="muted">{d.what}</span>
                  </li>
                ))}
              </ul>
              <p className="field-hint mt-24">Riferimenti verificati al {KNOWLEDGE_DATE}. Dichiaro organizza i documenti: non certifica la conformità.</p>
            </section>
          </div>
        </>
      )}
    </>
  );
}
