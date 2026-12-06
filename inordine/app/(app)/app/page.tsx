import { ArrowRight, BookOpen, Inbox } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { requireSubscriber } from "@/lib/account";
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
  const [catalogSize, month, recent] = await Promise.all([
    count("io_catalog", { account_id: account.id }),
    select<Order>("io_orders", { account_id: account.id }, { gte: ["created_at", monthStart()] }),
    select<Order>("io_orders", { account_id: account.id }, { order: ["created_at", "desc"], limit: 8 }),
  ]);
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
      {benvenuto && <p className="alert alert-info">Abbonamento attivo. Benvenuto in Inordine: parti dal catalogo, poi prova il primo ordine.</p>}

      {catalogSize === 0 ? (
        <div className="app-empty">
          <BookOpen size={28} aria-hidden="true" />
          <h2 className="h3">Primo passo: carica il catalogo</h2>
          <p>Inordine abbina le righe degli ordini ai tuoi codici articolo. Esporta il listino dal gestionale in CSV (codice e descrizione bastano) e caricalo: ci vuole un minuto.</p>
          <Link href="/app/catalogo" className="btn btn-primary">
            Carica il catalogo <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      ) : (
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
              <p className="kpi-note">{minutes} min a mano, ~1,5 min a controllare</p>
            </div>
          </div>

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
