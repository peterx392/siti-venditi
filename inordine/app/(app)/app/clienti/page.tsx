import { ArrowRight, FileCheck2 } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { CustomerManager } from "@/components/app/CustomerManager";
import { requireSubscriber } from "@/lib/account";
import { itDate } from "@/lib/certificati";
import { daysAgo, loadCert, summarize } from "@/lib/certificati-data";
import { select } from "@/lib/db";
import type { Alias } from "@/lib/orders";

export const metadata = { title: "Clienti" };

export default async function Clienti() {
  const { account } = await requireSubscriber("/app/clienti");
  const [data, aliases] = await Promise.all([
    loadCert(account.id),
    select<Alias>("io_aliases", { account_id: account.id }, { order: ["created_at", "desc"] }),
  ]);
  const since = daysAgo(365);
  const rows = data.customers
    .map((c) => summarize(account, data, c, since))
    .sort((a, b) => b.pendingProducts - a.pendingProducts || b.orders - a.orders || a.customer.name.localeCompare(b.customer.name));
  const toSend = rows.filter((r) => r.pendingProducts > 0);
  const setupDone = data.purchases.length > 0 && data.docs.length > 0;
  const general = aliases.filter((a) => !a.customer_id).map((a) => ({ id: a.id, phrase: a.phrase, code: a.code }));

  return (
    <>
      <PageHead
        title="Clienti"
        intro="Ordini, memoria degli abbinamenti e certificazioni dei prodotti che hai venduto a ciascun cliente. Apri un cliente per preparare la mail con tutti i documenti."
      />

      {!setupDone ? (
        <section className="cert-callout">
          <FileCheck2 size={22} aria-hidden="true" />
          <div>
            <h2 className="h3">Manda a ogni cliente le certificazioni di quello che ha comprato</h2>
            <p className="small">
              Importa da chi compri cosa (l&apos;export acquisti del gestionale) e carica schede tecniche, schede di sicurezza e dichiarazioni: Inordine
              abbina a ogni prodotto venduto il suo fornitore e i suoi documenti, e prepara la mail per il cliente.
            </p>
          </div>
          <Link href="/app/documenti" className="btn btn-primary btn-sm">
            Inizia da fornitori e documenti <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      ) : toSend.length > 0 ? (
        <p className="alert alert-info" role="status">
          {toSend.length === 1 ? "1 cliente ha" : `${toSend.length} clienti hanno`} documenti mai ricevuti per prodotti comprati negli ultimi 12 mesi. Sono in cima
          all&apos;elenco.
        </p>
      ) : null}

      {rows.length > 0 && (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Cliente</th>
                <th className="num">Ordini</th>
                <th className="num">Prodotti (12 mesi)</th>
                <th>Documenti</th>
                <th>Ultimo invio</th>
                <th aria-label="Apri" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.customer.id}>
                  <td>
                    <Link href={`/app/clienti/${r.customer.id}`} className="strong">
                      {r.customer.name}
                    </Link>
                    <span className="small muted cert-sub">{r.customer.email ?? "email non indicata"}</span>
                  </td>
                  <td className="num">{r.orders}</td>
                  <td className="num">{r.lines.length}</td>
                  <td>
                    {r.lines.length === 0 ? (
                      <span className="small muted">—</span>
                    ) : (
                      <span className="cert-chips">
                        {r.pendingProducts > 0 && <span className="badge badge-warn">{r.pendingProducts} da mandare</span>}
                        {r.missing > 0 && <span className="badge badge-neutral">{r.missing} senza documenti</span>}
                        {r.pendingProducts === 0 && r.missing === 0 && <span className="badge badge-ok">tutto mandato</span>}
                      </span>
                    )}
                  </td>
                  <td className="small">{r.lastSent ? itDate(r.lastSent) : <span className="muted">mai</span>}</td>
                  <td>
                    <Link href={`/app/clienti/${r.customer.id}`} className="btn btn-ghost btn-sm" aria-label={`Apri ${r.customer.name}`}>
                      Apri <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CustomerManager empty={rows.length === 0} general={general} />
    </>
  );
}
