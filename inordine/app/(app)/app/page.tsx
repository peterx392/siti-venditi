import { ArrowRight, FileCheck2, Inbox, Upload } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { SampleCatalogButton } from "@/components/app/SampleCatalogButton";
import { SetupGuide, type SetupStep } from "@/components/app/SetupGuide";
import { TrackOnce } from "@/components/app/Track";
import { requireSubscriber } from "@/lib/account";
import { catalog as sampleCatalog, catalogCodes as sampleCodes } from "@/lib/catalog";
import { daysAgo, loadCert, summarize } from "@/lib/certificati-data";
import { count, select } from "@/lib/db";
import { STATUS_BADGE, STATUS_LABEL, type Order } from "@/lib/orders";

export const metadata = { title: "Panoramica" };

function monthStart() {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
}

export default async function Panoramica({ searchParams }: { searchParams: Promise<{ benvenuto?: string }> }) {
  const { account } = await requireSubscriber("/app");
  const { benvenuto } = await searchParams;
  const [catalogSize, month, recent, ordersTotal, confirmedTotal, someCodes] = await Promise.all([
    count("io_catalog", { account_id: account.id }),
    select<Order>("io_orders", { account_id: account.id }, { gte: ["created_at", monthStart()] }),
    select<Order>("io_orders", { account_id: account.id }, { order: ["created_at", "desc"], limit: 8 }),
    count("io_orders", { account_id: account.id }),
    count("io_orders", { account_id: account.id }, { inList: ["status", ["confermato", "esportato"]] }),
    select<{ code: string }>("io_catalog", { account_id: account.id }, { limit: 60 }),
  ]);
  // Certificazioni ai clienti: quanti clienti hanno documenti mai ricevuti (solo se l'archivio documenti è avviato).
  const cert = confirmedTotal > 0 ? await loadCert(account.id) : null;
  const certQueue = cert && cert.docs.length ? cert.customers.filter((c) => summarize(account, cert, c, daysAgo(365)).pendingProducts > 0).length : 0;
  const usingSample = catalogSize === sampleCatalog.length && someCodes.every((c) => sampleCodes.has(c.code));
  const firstToCheck = recent.find((o) => o.status === "da_verificare");

  // Primi passi: ogni passo si segna da solo leggendo i dati dell'account.
  const steps: SetupStep[] = [
    {
      title: "Carica il tuo catalogo",
      done: catalogSize > 0,
      body:
        catalogSize === 0 ? (
          <p>Inordine abbina le righe degli ordini ai tuoi codici articolo. Esporta il listino dal gestionale in CSV: bastano codice e descrizione. Non ce l&apos;hai sotto mano? Parti dal catalogo d&apos;esempio e lo sostituisci dopo.</p>
        ) : usingSample ? (
          <p>Stai usando il catalogo d&apos;esempio ({sampleCatalog.length} articoli di imballaggio, codici inventati). Quando vuoi, importa il tuo listino e scegli &laquo;Sostituisci tutto il catalogo attuale&raquo;.</p>
        ) : (
          <p>{catalogSize.toLocaleString("it-IT")} articoli in catalogo. Puoi aggiungere i sinonimi che usano i clienti in qualsiasi momento.</p>
        ),
      actions:
        catalogSize === 0 ? (
          <>
            <Link href="/app/catalogo" className="btn btn-primary">
              <Upload size={18} aria-hidden="true" /> Carica il CSV
            </Link>
            <SampleCatalogButton />
          </>
        ) : (
          <Link href="/app/catalogo" className="btn btn-secondary btn-sm">
            Apri il catalogo
          </Link>
        ),
    },
    {
      title: "Leggi il primo ordine",
      done: ordersTotal > 0,
      body: <p>Incolla un&apos;email d&apos;ordine vera, o carica il PDF o la foto. In pochi secondi hai la bozza con i codici abbinati. Se non ne hai una sotto mano, usa l&apos;ordine d&apos;esempio.</p>,
      actions: (
        <>
          <Link href="/app/nuovo" className="btn btn-primary">
            <Inbox size={18} aria-hidden="true" /> Nuovo ordine
          </Link>
          <Link href="/app/nuovo?esempio=1" className="btn btn-ghost">
            Usa l&apos;ordine d&apos;esempio
          </Link>
        </>
      ),
    },
    {
      title: "Controlla, conferma ed esporta",
      done: confirmedTotal > 0,
      body: <p>Le righe incerte sono in giallo, con le alternative già pronte. Quando confermi, le correzioni diventano memoria del cliente; poi scarichi il CSV o il file per Easyfatt.</p>,
      actions: (
        <Link href={firstToCheck ? `/app/ordini/${firstToCheck.id}` : "/app/ordini"} className="btn btn-primary">
          {firstToCheck ? "Apri l'ordine da controllare" : "Vai agli ordini"} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      ),
    },
  ];
  const toCheck = month.filter((o) => o.status === "da_verificare").length;
  const done = month.filter((o) => o.status === "confermato" || o.status === "esportato");
  const lines = done.reduce((n, o) => n + o.lines.length, 0);
  const corrections = done.reduce((n, o) => n + (o.corrections ?? 0), 0);
  const auto = lines ? Math.round(((lines - corrections) / lines) * 100) : null;
  const minutes = ((account.settings ?? {}) as { minutes_per_order?: number }).minutes_per_order ?? 7;
  const saved = Math.round((done.length * Math.max(minutes - 1.5, 0)) / 6) / 10;

  return (
    <>
      <PageHead
        title="Panoramica"
        intro="Gli ordini del mese, quelli da controllare e il tempo che stai recuperando."
        actions={
          <Link href="/app/nuovo" className="btn btn-primary">
            <Inbox size={18} aria-hidden="true" /> Nuovo ordine
          </Link>
        }
      />
      {benvenuto && <p className="alert alert-info">Abbonamento attivo. Benvenuto in Inordine: i primi passi qui sotto ti portano al primo ordine confermato.</p>}
      {benvenuto && <TrackOnce event="abbonamento_attivo" props={{ prodotto: "inordine", piano: account.plan }} once={`attivo:${account.id}`} />}
      {/* Primo valore = primo ordine confermato da una persona (attivazione, docs/crescita.md). */}
      {confirmedTotal > 0 && <TrackOnce event="primo_valore" props={{ prodotto: "inordine" }} once={`valore:${account.id}`} />}

      {/* La chiave cambia quando un passo si completa: la guida riapre il primo passo ancora da fare. */}
      <SetupGuide key={steps.map((st) => (st.done ? 1 : 0)).join("")} steps={steps} />

      {catalogSize > 0 && (
        <>
          <div className="kpis">
            <div className="kpi">
              <p className="kpi-label">Da verificare</p>
              <p className="kpi-value">{toCheck}</p>
              <p className="kpi-note">{toCheck ? <Link href="/app/ordini?stato=da_verificare">Apri la coda</Link> : "Coda vuota"}</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Ordini confermati nel mese</p>
              <p className="kpi-value">{done.length}</p>
              <p className="kpi-note">{lines} righe</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Righe giuste al primo colpo</p>
              <p className="kpi-value">{auto === null ? "—" : `${auto}%`}</p>
              <p className="kpi-note">Sale con la memoria cliente</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Ore recuperate (stima)</p>
              <p className="kpi-value">{saved.toLocaleString("it-IT")}</p>
              <p className="kpi-note">
                <Link href="/app/resoconto">Resoconto del mese</Link>
              </p>
            </div>
          </div>

          {cert && (cert.docs.length === 0 || certQueue > 0) && (
            <section className="cert-callout">
              <FileCheck2 size={22} aria-hidden="true" />
              <div>
                <h2 className="h3">
                  {cert.docs.length === 0
                    ? "Manda ai clienti le certificazioni di quello che hanno comprato"
                    : `${certQueue} ${certQueue === 1 ? "cliente ha" : "clienti hanno"} documenti da ricevere`}
                </h2>
                <p className="small">
                  {cert.docs.length === 0
                    ? "Dagli ordini confermati Inordine sa cosa hai venduto a chi: carica gli acquisti e i documenti dei prodotti e prepara la mail per ogni cliente."
                    : "Prodotti nuovi o documenti appena aggiornati, per acquisti degli ultimi 12 mesi. La mail è già scritta."}
                </p>
              </div>
              <Link href={cert.docs.length === 0 ? "/app/documenti" : "/app/clienti"} className="btn btn-secondary btn-sm">
                {cert.docs.length === 0 ? "Inizia" : "Vedi i clienti"} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </section>
          )}

          <section className="card">
            <div className="row-actions" style={{ justifyContent: "space-between" }}>
              <h2 className="h3" style={{ margin: 0 }}>Ultimi ordini</h2>
              <Link href="/app/ordini" className="link-arrow small">Tutti gli ordini</Link>
            </div>
            {recent.length === 0 ? (
              <p className="muted small mt-24">Nessun ordine ancora. Incolla il testo di un&apos;email d&apos;ordine in &quot;Nuovo ordine&quot;.</p>
            ) : (
              <div className="table-wrap mt-24">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Arrivato</th>
                      <th className="num">Righe</th>
                      <th>Stato</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <Link className="cell-link" href={`/app/ordini/${o.id}`}>{o.customer_name ?? "Cliente da indicare"}</Link>
                        </td>
                        <td>{new Date(o.created_at).toLocaleString("it-IT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                        <td className="num">{o.lines.length}</td>
                        <td><span className={`badge ${STATUS_BADGE[o.status]}`}>{STATUS_LABEL[o.status]}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
