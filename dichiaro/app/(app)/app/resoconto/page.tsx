import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { PrintButton } from "@/components/app/PrintButton";
import { TrackOnce } from "@/components/app/Track";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import { CHECKS, type Article, type DocumentRow, type RequestRow, type Supplier } from "@/lib/fascicolo";
import { KNOWLEDGE_DATE } from "@/lib/ppwr";
import { site } from "@/lib/site";

export const metadata = { title: "Stato dell'archivio" };

/**
 * Stato dell'archivio PPWR (leva fidelizzazione, esperimento E7 in docs/crescita.md): una pagina da stampare per il
 * titolare o da allegare a un cliente che chiede "a che punto siete". Solo dati dell'account; nessuna affermazione di
 * conformità (Dichiaro organizza i documenti, non certifica).
 */

const monthStart = (d = new Date(), back = 0) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back, 1)).toISOString();
const days = (iso: string | null) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 864e5) : 0);

export default async function StatoArchivio() {
  const { account } = await requireSubscriber("/app/resoconto");
  const [articles, requests, suppliers, docs] = await Promise.all([
    select<Article>("dc_articles", { account_id: account.id }, { limit: 5000 }),
    select<RequestRow>("dc_requests", { account_id: account.id }),
    select<Supplier>("dc_suppliers", { account_id: account.id }),
    select<DocumentRow>("dc_documents", { account_id: account.id }, { gte: ["created_at", monthStart(new Date(), 1)] }),
  ]);
  const thisMonth = monthStart();
  const avg = articles.length ? Math.round(articles.reduce((n, a) => n + a.completeness, 0) / articles.length) : 0;
  const complete = articles.filter((a) => a.completeness >= 100).length;
  const open = requests.filter((r) => r.status === "inviata");
  const oldest = open.reduce((m, r) => Math.max(m, days(r.sent_at)), 0);
  const docsNow = docs.filter((d) => d.created_at >= thisMonth).length;
  const docsBefore = docs.length - docsNow;
  const answeredNow = requests.filter((r) => r.received_at && r.received_at >= thisMonth).length;
  const shared = articles.filter((a) => a.share_enabled).length;
  const unclear = articles.filter((a) => a.role === "da_capire").length;

  // Le voci che mancano più spesso: dicono cosa chiedere a tutti i fornitori in una volta.
  const gaps = CHECKS.map((c) => {
    let missing = 0;
    let verify = 0;
    for (const a of articles) {
      const st = a.checklist.find((x) => x.key === c.key)?.status;
      if (st === "mancante") missing += 1;
      else if (st === "da_verificare") verify += 1;
    }
    return { ...c, missing, verify };
  })
    .filter((g) => g.missing + g.verify > 0)
    .sort((x, y) => y.missing + y.verify - (x.missing + x.verify));
  const maxGap = Math.max(1, ...gaps.map((g) => g.missing + g.verify));

  // Fornitori: completezza media dei loro articoli e attesa della richiesta più vecchia.
  const bySupplier = suppliers
    .map((s) => {
      const arts = articles.filter((a) => a.supplier_id === s.id);
      const reqs = open.filter((r) => r.supplier_id === s.id);
      return {
        s,
        n: arts.length,
        avg: arts.length ? Math.round(arts.reduce((n, a) => n + a.completeness, 0) / arts.length) : null,
        open: reqs.length,
        wait: reqs.reduce((m, r) => Math.max(m, days(r.sent_at)), 0),
      };
    })
    .filter((x) => x.n > 0 || x.open > 0)
    .sort((x, y) => y.wait - x.wait || (x.avg ?? 0) - (y.avg ?? 0))
    .slice(0, 12);
  const today = new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <TrackOnce event="resoconto_aperto" props={{ prodotto: "dichiaro" }} />
      <PageHead
        title="Stato dell'archivio"
        intro="A che punto sono i fascicoli PPWR, cosa manca e chi deve rispondere. Si stampa su un foglio per il titolare o per un cliente."
        actions={<PrintButton />}
      />
      <p className="report-print-head">
        {site.name} · {account.company ?? "Stato dell'archivio PPWR"} · al {today}
      </p>

      {articles.length === 0 ? (
        <div className="app-empty">
          <h2 className="h3">Ancora nessun fascicolo</h2>
          <p>Lo stato dell&apos;archivio si compila da solo man mano che analizzi le schede dei fornitori.</p>
          <Link href="/app/analizza" className="btn btn-primary">Analizza una scheda</Link>
        </div>
      ) : (
        <>
          <section className="report-hero" aria-label="L'archivio in tre numeri">
            <div>
              <p className="report-k">Archivio pronto</p>
              <p className="report-n">{avg}%</p>
              <span className="report-delta">media su {articles.length} {articles.length === 1 ? "articolo" : "articoli"}</span>
              <p className="report-note">Ogni voce presente vale 1, da verificare ½. Le voci che non servono (PFAS, riutilizzo) non contano.</p>
            </div>
            <div>
              <p className="report-k">Fascicoli completi</p>
              <p className="report-n">
                {complete}
                <span className="report-of"> / {articles.length}</span>
              </p>
              <span className={`report-delta ${unclear ? "is-down" : "is-up"}`}>
                {unclear ? `${unclear} con il ruolo da chiarire` : "ruolo chiarito su tutti"}
              </span>
              <p className="report-note">Il ruolo decide chi redige la dichiarazione UE: chi mette il proprio marchio è fabbricante (art. 3).</p>
            </div>
            <div>
              <p className="report-k">Richieste in attesa</p>
              <p className="report-n">{open.length}</p>
              <span className={`report-delta ${oldest > 10 ? "is-down" : ""}`}>
                {open.length ? `la più vecchia da ${oldest} giorni` : "nessuna in attesa"}
              </span>
              <p className="report-note">
                {answeredNow} risposte ricevute questo mese. Dopo 10 giorni conviene un sollecito: lo trovi in{" "}
                <Link href="/app/fornitori">Fornitori e richieste</Link>.
              </p>
            </div>
          </section>

          <div className="kpis">
            <div className="kpi">
              <p className="kpi-label">Documenti caricati nel mese</p>
              <p className="kpi-value">{docsNow}</p>
              <p className="kpi-note">{docsBefore} il mese prima</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Articoli con vuoti</p>
              <p className="kpi-value">{articles.length - complete}</p>
              <p className="kpi-note">
                <Link href="/app/articoli">Apri l&apos;elenco</Link>
              </p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Fascicoli condivisi con i clienti</p>
              <p className="kpi-value">{shared}</p>
              <p className="kpi-note">Link in sola lettura, revocabili</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Fornitori</p>
              <p className="kpi-value">{suppliers.length}</p>
              <p className="kpi-note">{open.length ? `${new Set(open.map((r) => r.supplier_id)).size} devono rispondere` : "nessuno deve rispondere"}</p>
            </div>
          </div>

          <div className="report-grid">
            <section className="card" aria-labelledby="r-fornitori">
              <h2 className="h3" id="r-fornitori">Fornitori</h2>
              <div className="table-wrap mt-24">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Fornitore</th>
                      <th className="num">Articoli</th>
                      <th className="num">Pronto</th>
                      <th className="num">In attesa da</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bySupplier.map((x) => (
                      <tr key={x.s.id}>
                        <td>{x.s.name}</td>
                        <td className="num">{x.n}</td>
                        <td className="num">{x.avg === null ? "—" : `${x.avg}%`}</td>
                        <td className="num">{x.open ? `${x.wait} gg` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card" aria-labelledby="r-vuoti">
              <h2 className="h3" id="r-vuoti">Le voci che mancano più spesso</h2>
              <p className="small muted report-sub">Da chiedere a tutti i fornitori nella stessa richiesta.</p>
              {gaps.length ? (
                <ul className="report-bars mt-24">
                  {gaps.map((g) => (
                    <li key={g.key} className={g.missing ? "is-warn" : ""}>
                      <span>{g.label}</span>
                      <span className="report-bar" aria-hidden="true">
                        <span style={{ width: `${Math.round(((g.missing + g.verify) / maxGap) * 100)}%` }} />
                      </span>
                      <span className="tabular" title={`${g.missing} mancanti, ${g.verify} da verificare`}>
                        {g.missing + g.verify}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small muted mt-24">Nessuna voce aperta: tutti i fascicoli sono completi.</p>
              )}
            </section>
          </div>
        </>
      )}
      <p className="small muted mt-32">
        Riferimenti normativi verificati al {KNOWLEDGE_DATE}. {site.name} organizza e verifica i documenti: non certifica la conformità, la responsabilità
        resta dell&apos;operatore economico.
      </p>
    </>
  );
}
