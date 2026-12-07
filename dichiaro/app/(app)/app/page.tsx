import { FileSearch } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { SetupGuide, type SetupStep } from "@/components/app/SetupGuide";
import { TrackOnce } from "@/components/app/Track";
import { planOf, requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { Article, RequestRow } from "@/lib/fascicolo";
import { KNOWLEDGE_DATE } from "@/lib/ppwr";

export const metadata = { title: "Panoramica" };

const DATES = [
  { when: "12 agosto 2026", what: "Il PPWR si applica: dichiarazione UE e documentazione tecnica per ogni imballaggio." },
  { when: "3 dicembre 2026", what: "Il Consiglio dei ministri approva in esame preliminare lo schema di decreto italiano (sistema sanzionatorio, banca dati nazionale degli imballaggi): importi non ancora pubblicati, verifica in Gazzetta Ufficiale." },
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
  const canShare = !!plan?.caps.share;
  const unclear = articles.find((a) => a.role === "da_capire");
  const target = unclear ?? worst[0] ?? articles[0];

  // Primi passi (setup assistant): ogni passo si segna da solo dai dati dell'account.
  const steps: SetupStep[] = [
    {
      title: "Analizza la prima scheda tecnica",
      done: articles.length > 0,
      body: (
        <p>
          Carica la scheda o la dichiarazione del fornitore di un articolo che vendi spesso. Dichiaro crea il fascicolo, legge componenti e documenti e segna
          cosa manca. Non hai una scheda a portata di mano? Prova con quella d&apos;esempio.
        </p>
      ),
      actions: (
        <>
          <Link href="/app/analizza" className="btn btn-primary">Analizza una scheda</Link>
          <Link href="/app/analizza?esempio=1" className="btn btn-ghost">Prova con una scheda d&apos;esempio</Link>
        </>
      ),
    },
    {
      title: "Chiarisci il tuo ruolo sull'articolo",
      done: articles.length > 0 && !unclear,
      body: (
        <p>
          Se sull&apos;imballaggio c&apos;è il tuo marchio o quello di un tuo cliente, chi lo fa fabbricare è il fabbricante e redige la dichiarazione UE.
          Rispondi alla domanda in cima al fascicolo: le voci da raccogliere dipendono da questo.
        </p>
      ),
      actions: target ? <Link href={`/app/articoli/${target.id}`} className="btn btn-primary">Apri il fascicolo {target.code}</Link> : undefined,
    },
    {
      title: "Prepara la richiesta al fornitore",
      done: requests.length > 0,
      body: (
        <p>
          Dal fascicolo, &quot;Chiedi al fornitore&quot; prepara l&apos;email con i documenti mancanti. La mandi tu; Dichiaro tiene il conto delle risposte e
          dei solleciti.
        </p>
      ),
      actions: target ? <Link href={`/app/articoli/${target.id}`} className="btn btn-primary">Vai al fascicolo</Link> : undefined,
    },
    ...(canShare
      ? [
          {
            title: "Condividi un fascicolo con un cliente",
            done: articles.some((a) => a.share_enabled),
            body: <p>Accendi &quot;Condividi il fascicolo&quot;: il cliente vede checklist e documenti da un link in sola lettura, che puoi spegnere quando vuoi.</p>,
            actions: target ? <Link href={`/app/articoli/${target.id}`} className="btn btn-primary">Apri il fascicolo {target.code}</Link> : undefined,
          },
        ]
      : []),
  ];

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
      {benvenuto && <p className="alert alert-info">Abbonamento attivo. Qui sotto trovi i primi passi: in pochi minuti hai il primo fascicolo e la richiesta per il fornitore.</p>}
      {benvenuto && <TrackOnce event="abbonamento_attivo" props={{ prodotto: "dichiaro", piano: account.plan }} once={`attivo:${account.id}`} />}
      {/* Primo valore = primo fascicolo creato da una scheda (attivazione, docs/crescita.md). */}
      {articles.length > 0 && <TrackOnce event="primo_valore" props={{ prodotto: "dichiaro" }} once={`valore:${account.id}`} />}

      <SetupGuide steps={steps} />

      {articles.length > 0 && (
        <>
          <div className="kpis">
            <div className="kpi">
              <p className="kpi-label">Archivio pronto</p>
              <p className="kpi-value">{avg}%</p>
              <div className="meter-bar mt-4"><span style={{ width: `${avg}%` }} /></div>
              <p className="kpi-note">
                <Link href="/app/resoconto">Stato dell&apos;archivio</Link>
              </p>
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
