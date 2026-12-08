import { Link2 } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { ArticleImport } from "@/components/app/ArticleImport";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import { ROLE_LABEL, type Article, type Supplier } from "@/lib/fascicolo";

export const metadata = { title: "Articoli" };

export default async function Articoli({ searchParams }: { searchParams: Promise<{ filtro?: string; q?: string }> }) {
  const { account } = await requireSubscriber("/app/articoli");
  const { filtro = "tutti", q = "" } = await searchParams;
  const [articles, suppliers] = await Promise.all([
    select<Article>("dc_articles", { account_id: account.id }, { order: ["code", "asc"], limit: 5000 }),
    select<Supplier>("dc_suppliers", { account_id: account.id }),
  ]);
  const sup = new Map(suppliers.map((s) => [s.id, s.name]));
  const s = q.toLowerCase();
  const list = articles
    .filter((a) => (filtro === "vuoti" ? a.completeness < 100 : filtro === "completi" ? a.completeness === 100 : true))
    .filter((a) => !s || `${a.code} ${a.name} ${sup.get(a.supplier_id ?? "") ?? ""}`.toLowerCase().includes(s));

  return (
    <>
      <PageHead
        title="Articoli"
        intro="Un fascicolo per ogni imballaggio che vendi, con i documenti e quello che manca."
        actions={
          <>
            {articles.length > 0 && (
              <Link href="/app/articoli/pacchetto" className="btn btn-secondary btn-sm">
                <Link2 size={16} aria-hidden="true" /> Link per un cliente
              </Link>
            )}
            <ArticleImport />
          </>
        }
      />
      <div className="row-actions" style={{ justifyContent: "space-between", marginBottom: 16 }}>
        <nav className="tabs" style={{ marginBottom: 0, borderBottom: 0 }} aria-label="Filtra">
          {[
            ["tutti", `Tutti ${articles.length}`],
            ["vuoti", `Con vuoti ${articles.filter((a) => a.completeness < 100).length}`],
            ["completi", `Completi ${articles.filter((a) => a.completeness === 100).length}`],
          ].map(([k, l]) => (
            <Link key={k} href={`/app/articoli?filtro=${k}`} className={`tab ${filtro === k ? "is-active" : ""}`}>{l}</Link>
          ))}
        </nav>
        <form>
          <input type="hidden" name="filtro" value={filtro} />
          <input className="search-input" type="search" name="q" defaultValue={q} placeholder="Cerca codice, nome o fornitore" aria-label="Cerca" />
        </form>
      </div>
      {list.length === 0 ? (
        <div className="app-empty">
          <h2 className="h3">{articles.length ? "Nessun articolo trovato" : "Ancora nessun articolo"}</h2>
          <p>{articles.length ? "Cambia filtro o ricerca." : "Analizza una scheda tecnica oppure importa l'elenco degli articoli in CSV (codice; nome; fornitore)."}</p>
          {!articles.length && <Link href="/app/analizza" className="btn btn-primary">Analizza una scheda</Link>}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="tbl tbl-cards">
            <thead>
              <tr>
                <th>Articolo</th>
                <th>Fornitore</th>
                <th>Ruolo</th>
                <th>Fascicolo</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link className="cell-link" href={`/app/articoli/${a.id}`}>{a.code}</Link>
                    <div className="small muted">{a.name}</div>
                  </td>
                  <td data-label="Fornitore">{sup.get(a.supplier_id ?? "") ?? "—"}</td>
                  <td data-label="Ruolo">{ROLE_LABEL[a.role]}</td>
                  <td data-label="Fascicolo" style={{ minWidth: 140 }}>
                    <div className="meter-bar"><span style={{ width: `${a.completeness}%` }} className={a.completeness < 50 ? "is-high" : ""} /></div>
                    <span className="small tabular">{a.completeness}% · {a.checklist.filter((c) => c.status === "mancante").length} mancanti</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
