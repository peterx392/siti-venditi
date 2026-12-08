import { FileText } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ZipButton } from "@/components/app/ZipButton";
import { docState, itDate, KIND_LABEL, zipName, type Dispatch, type DocRow } from "@/lib/certificati";
import { dbReady, get, select } from "@/lib/db";

export const metadata: Metadata = { title: "Documentazione dei prodotti", robots: { index: false, follow: false } };

/**
 * Pagina che riceve il cliente: i documenti dei prodotti che gli sono stati forniti, in sola lettura, finché il link
 * è attivo. Il nome del produttore compare solo se chi ha preparato l'invio l'ha scelto.
 */
export default async function DocumentiCliente({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!dbReady()) notFound();
  const d = await get<Dispatch & { account_id: string }>("io_dispatches", { token });
  const expired = !!d?.expires_at && d.expires_at < new Date().toISOString();
  if (!d || d.revoked) notFound();
  const [account, customer, docs] = await Promise.all([
    get<{ company: string | null }>("accounts", { id: d.account_id }),
    d.customer_id ? get<{ name: string }>("io_customers", { id: d.customer_id, account_id: d.account_id }) : null,
    d.document_ids.length ? select<DocRow>("io_documents", { account_id: d.account_id }, { inList: ["id", d.document_ids] }) : Promise.resolve([] as DocRow[]),
  ]);
  const byId = new Map(docs.map((x) => [x.id, x]));
  const company = account?.company ?? null;
  const to = company ? `a ${company}` : "al fornitore";
  const by = company ? `da ${company}` : "dal fornitore";

  return (
    <section className="section page-top">
      <div className="container narrow">
        <p className="eyebrow">{company ? `Documentazione condivisa da ${company}` : "Documentazione dei prodotti"}</p>
        <h1 className="h2">{customer ? `Documenti dei prodotti forniti a ${customer.name}` : "Documenti dei prodotti forniti"}</h1>
        {expired ? (
          <p className="alert alert-warn mt-32">Questo link è scaduto il {itDate(d.expires_at)}. Chiedi {to} di mandarne uno nuovo.</p>
        ) : (
          <>
            <p className="muted">
              {d.items.length} {d.items.length === 1 ? "prodotto" : "prodotti"} · {docs.length} {docs.length === 1 ? "documento" : "documenti"} · link attivo fino al{" "}
              {itDate(d.expires_at)}
            </p>
            {docs.length > 1 && (
              <ZipButton
                className="mt-24"
                name={`Documenti ${customer?.name ?? ""}`.trim()}
                files={docs.map((x) => ({ name: zipName(x), url: `/api/d/${token}?doc=${x.id}` }))}
              />
            )}
            <ul className="list-plain cert-public mt-32">
              {d.items.map((it) => (
                <li key={it.code}>
                  <p className="strong">
                    <span className="mono">{it.code}</span>
                    {it.description ? ` · ${it.description}` : ""}
                  </p>
                  {d.show_supplier && it.supplier && <p className="small muted">Produttore: {it.supplier}</p>}
                  <ul className="list-plain">
                    {it.document_ids
                      .map((id) => byId.get(id))
                      .filter((x): x is DocRow => !!x)
                      .map((x) => (
                        <li key={x.id} className="row-actions">
                          <FileText size={16} aria-hidden="true" />
                          <a href={`/api/d/${token}?doc=${x.id}`} target="_blank" rel="noreferrer">
                            {KIND_LABEL[x.kind]}
                          </a>
                          <span className="small muted">
                            {x.name}
                            {x.valid_until ? ` · valido fino al ${itDate(x.valid_until)}` : ""}
                            {docState(x) === "scaduto" ? " · scaduto" : ""}
                          </span>
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="field-hint mt-48">I documenti sono quelli emessi dai produttori e raccolti {by}.</p>
      </div>
    </section>
  );
}
