import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { DocumentsTable, DocumentsUpload, PurchasesImport, SupplierTable, type SupplierRow } from "@/components/app/CertTools";
import { TrackOnce } from "@/components/app/Track";
import { requireSubscriber } from "@/lib/account";
import { docsFor, docState, normCode, pickPurchase, soldItems, type DocRow } from "@/lib/certificati";
import { daysAgo, loadCert, summarize } from "@/lib/certificati-data";
import { select } from "@/lib/db";
import type { CatalogRow } from "@/lib/orders";

export const metadata = { title: "Fornitori e documenti" };

export default async function FornitoriDocumenti() {
  const { account } = await requireSubscriber("/app/documenti");
  const [data, catalog] = await Promise.all([
    loadCert(account.id),
    select<CatalogRow>("io_catalog", { account_id: account.id }, { limit: 20000 }),
  ]);
  const since = daysAgo(365);

  // Copertura: ogni prodotto venduto negli ultimi 12 mesi (a qualunque cliente), il suo fornitore, i suoi documenti.
  const sold = soldItems(data.orders.filter((o) => o.status === "confermato" || o.status === "esportato"), since);
  const coverage = sold.map((it) => {
    const p = pickPurchase(it.key, it.last, data.purchases);
    const { own } = docsFor(it.key, p?.supplier_id ?? null, data.docs);
    const validOwn = own.filter((d) => docState(d) !== "scaduto");
    return { it, supplierId: p?.supplier_id ?? null, ok: validOwn.length > 0, expired: own.length > 0 && validOwn.length === 0 };
  });
  const covered = coverage.filter((c) => c.ok).length;
  const live = data.docs.filter((d) => !d.replaced_by);
  const expiring = live.filter((d) => docState(d) !== "valido").length;
  const queue = data.customers
    .map((c) => summarize(account, data, c, since))
    .filter((s) => s.pendingProducts > 0)
    .sort((a, b) => b.pendingDocs - a.pendingDocs)
    .slice(0, 12);

  // Fornitori: quanti articoli compri da loro, quanti documenti hai, cosa chiedere (venduti senza documento valido).
  const rows: SupplierRow[] = data.suppliers
    .map((s) => ({
      ...s,
      codes: new Set(data.purchases.filter((p) => p.supplier_id === s.id).map((p) => normCode(p.code))).size,
      docs: live.filter((d) => d.supplier_id === s.id).length,
      missing: coverage
        .filter((c) => c.supplierId === s.id && !c.ok)
        .map((c) => ({ code: c.it.code, description: c.it.description, expired: c.expired })),
    }))
    .sort((a, b) => b.missing.length - a.missing.length || b.codes - a.codes);

  // Codici noti (per riconoscerli nei nomi dei file) e fornitore abituale di ciascuno.
  const codes = [...new Set([...catalog.map((c) => c.code), ...data.purchases.map((p) => p.code)])];
  const supplierOf: Record<string, string> = {};
  for (const p of [...data.purchases].sort((a, b) => ((a.purchase_date ?? "") < (b.purchase_date ?? "") ? -1 : 1))) {
    if (p.supplier_id) supplierOf[normCode(p.code)] = p.supplier_id;
  }
  const lastImport = data.purchases.reduce<string | null>((m, p) => (!m || p.created_at > m ? p.created_at : m), null);

  return (
    <>
      <TrackOnce event="documenti_aperto" props={{ prodotto: "inordine" }} />
      <PageHead
        title="Fornitori e documenti"
        intro="Da chi compri cosa e i documenti di ogni prodotto. Con questi due elenchi Inordine sa quali certificazioni mandare a ogni cliente per quello che gli hai venduto."
      />

      <div className="kpis">
        <div className="kpi">
          <p className="kpi-label">Prodotti venduti (12 mesi)</p>
          <p className="kpi-value">{sold.length}</p>
          <p className="kpi-note">dagli ordini confermati</p>
        </div>
        <div className="kpi">
          <p className="kpi-label">Con documenti validi</p>
          <p className="kpi-value">{sold.length ? `${Math.round((covered / sold.length) * 100)}%` : "—"}</p>
          <p className="kpi-note">{covered} su {sold.length}</p>
        </div>
        <div className="kpi">
          <p className="kpi-label">Documenti scaduti o in scadenza</p>
          <p className="kpi-value">{expiring}</p>
          <p className="kpi-note">entro 30 giorni</p>
        </div>
        <div className="kpi">
          <p className="kpi-label">Clienti da aggiornare</p>
          <p className="kpi-value">{queue.length}</p>
          <p className="kpi-note">con documenti mai ricevuti</p>
        </div>
      </div>

      {queue.length > 0 && (
        <section className="card cert-queue" aria-labelledby="da-mandare">
          <h2 className="h3" id="da-mandare" style={{ marginTop: 0 }}>
            Da mandare ai clienti
          </h2>
          <p className="small muted">
            Documenti validi che il cliente non ha mai ricevuto, per prodotti comprati negli ultimi 12 mesi: nuovi prodotti, documenti appena caricati o nuove
            revisioni. Per le schede di sicurezza è un obbligo: la versione aggiornata va data a chi ha ricevuto il prodotto nei 12 mesi precedenti (REACH, art.
            31).
          </p>
          <ul className="list-plain cert-asks">
            {queue.map((s) => (
              <li key={s.customer.id}>
                <span>
                  <strong>{s.customer.name}</strong>
                  <span className="cert-sub muted">
                    {s.pendingProducts} {s.pendingProducts === 1 ? "prodotto" : "prodotti"} · {s.pendingDocs} {s.pendingDocs === 1 ? "documento" : "documenti"}
                    {s.lastSent ? "" : " · mai mandati"}
                  </span>
                </span>
                <Link href={`/app/clienti/${s.customer.id}`} className="btn btn-secondary btn-sm">
                  Prepara la mail <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card mt-32" aria-labelledby="acquisti">
        <h2 className="h3" id="acquisti" style={{ marginTop: 0 }}>
          <span className="cert-step">1</span> Da chi compri cosa
        </h2>
        <PurchasesImport rows={data.purchases.length} suppliers={data.suppliers.length} lastImport={lastImport} />
      </section>

      <section className="card mt-32" aria-labelledby="carica">
        <h2 className="h3" id="carica" style={{ marginTop: 0 }}>
          <span className="cert-step">2</span> Carica i documenti dei prodotti
        </h2>
        <p className="small muted">
          Schede tecniche, schede di sicurezza, dichiarazioni di conformità (anche MOCA per il contatto con alimenti), certificati. Riconosciamo il codice articolo
          se è scritto nel nome del file.
        </p>
        <DocumentsUpload codes={codes} suppliers={data.suppliers} supplierOf={supplierOf} />
      </section>

      <section className="mt-48" aria-labelledby="archivio">
        <h2 className="h3" id="archivio">
          Archivio documenti
        </h2>
        <DocumentsTable docs={data.docs as DocRow[]} suppliers={data.suppliers} />
      </section>

      <section className="mt-48" aria-labelledby="fornitori">
        <h2 className="h3" id="fornitori">
          Fornitori
        </h2>
        <p className="small muted">Inserisci l&apos;email dell&apos;ufficio qualità: le richieste dei documenti mancanti partono già indirizzate.</p>
        <SupplierTable rows={rows} company={account.company} />
      </section>
    </>
  );
}
