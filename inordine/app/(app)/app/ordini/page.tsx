import { Download } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import { STATUS_BADGE, STATUS_LABEL, type Order } from "@/lib/orders";

export const metadata = { title: "Ordini" };

const TABS: { key: string; label: string }[] = [
  { key: "da_verificare", label: "Da verificare" },
  { key: "confermato", label: "Confermati" },
  { key: "esportato", label: "Esportati" },
  { key: "tutti", label: "Tutti" },
];

export default async function Ordini({ searchParams }: { searchParams: Promise<{ stato?: string }> }) {
  const { account } = await requireSubscriber("/app/ordini");
  const { stato = "da_verificare" } = await searchParams;
  const all = await select<Order>("io_orders", { account_id: account.id }, { order: ["created_at", "desc"], limit: 500 });
  const orders = stato === "tutti" ? all.filter((o) => o.status !== "scartato") : all.filter((o) => o.status === stato);
  const confirmed = all.filter((o) => o.status === "confermato").length;

  return (
    <>
      <PageHead
        title="Ordini"
        intro="Controlla le bozze, conferma e scarica il file per il gestionale."
        actions={
          confirmed > 0 ? (
            <>
              <a href="/api/app/esporta" className="btn btn-secondary">
                <Download size={18} aria-hidden="true" /> CSV dei {confirmed} confermati
              </a>
              <a href="/api/app/esporta?formato=easyfatt" className="btn btn-ghost">Easyfatt XML</a>
            </>
          ) : null
        }
      />
      <nav className="tabs" aria-label="Filtra per stato">
        {TABS.map((t) => {
          const n = t.key === "tutti" ? all.filter((o) => o.status !== "scartato").length : all.filter((o) => o.status === t.key).length;
          return (
            <Link key={t.key} href={`/app/ordini?stato=${t.key}`} className={`tab ${stato === t.key ? "is-active" : ""}`}>
              {t.label} <span className="muted tabular">{n}</span>
            </Link>
          );
        })}
      </nav>
      {orders.length === 0 ? (
        <div className="app-empty">
          <h2 className="h3">Niente qui</h2>
          <p>{stato === "da_verificare" ? "Nessun ordine da controllare. Quando arriva un ordine, incollalo in Nuovo ordine." : "Nessun ordine in questo stato."}</p>
          <Link href="/app/nuovo" className="btn btn-primary">Nuovo ordine</Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Riferimento</th>
                <th>Arrivato</th>
                <th>Fonte</th>
                <th className="num">Righe</th>
                <th className="num">Da controllare</th>
                <th>Stato</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const doubt = o.lines.filter((l) => l.confidence !== "alta" || !l.code).length;
                return (
                  <tr key={o.id}>
                    <td><Link className="cell-link" href={`/app/ordini/${o.id}`}>{o.customer_name ?? "Cliente da indicare"}</Link></td>
                    <td>{o.reference ?? "—"}</td>
                    <td>{new Date(o.created_at).toLocaleString("it-IT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="small muted">{o.source}</td>
                    <td className="num">{o.lines.length}</td>
                    <td className="num">{o.status === "da_verificare" && doubt ? <span className="badge badge-warn">{doubt}</span> : "—"}</td>
                    <td><span className={`badge ${STATUS_BADGE[o.status]}`}>{STATUS_LABEL[o.status]}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
