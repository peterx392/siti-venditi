import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/app/AppShell";
import { CustomerDocs } from "@/components/app/CustomerDocs";
import { AliasList } from "@/components/app/CustomerManager";
import { TrackOnce } from "@/components/app/Track";
import { requireSubscriber } from "@/lib/account";
import { itDate } from "@/lib/certificati";
import { daysAgo, loadCert, summarize } from "@/lib/certificati-data";
import { select } from "@/lib/db";
import type { Alias } from "@/lib/orders";

export const metadata = { title: "Cliente" };

export default async function Cliente({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ periodo?: string }> }) {
  const { id } = await params;
  const { account } = await requireSubscriber(`/app/clienti/${id}`);
  const all = (await searchParams).periodo === "tutto";
  const [data, aliases] = await Promise.all([
    loadCert(account.id),
    select<Alias>("io_aliases", { account_id: account.id, customer_id: id }, { order: ["created_at", "desc"] }),
  ]);
  const customer = data.customers.find((c) => c.id === id);
  if (!customer) notFound();
  const s = summarize(account, data, customer, all ? undefined : daysAgo(365));
  const dispatches = data.dispatches.filter((d) => d.customer_id === id).slice(0, 30);
  const noSetup = data.purchases.length === 0 || data.docs.length === 0;

  return (
    <>
      <TrackOnce event="cliente_documenti_aperto" props={{ prodotto: "inordine" }} />
      <Link href="/app/clienti" className="link-back no-print">
        <ChevronLeft size={16} aria-hidden="true" /> Tutti i clienti
      </Link>
      <PageHead
        title={customer.name}
        intro={`${s.orders} ${s.orders === 1 ? "ordine confermato" : "ordini confermati"} · ${s.lines.length} ${s.lines.length === 1 ? "prodotto venduto" : "prodotti venduti"} ${all ? "in tutto lo storico" : "negli ultimi 12 mesi"} · ultimo invio di documenti: ${s.lastSent ? itDate(s.lastSent) : "mai"}`}
      />
      <CustomerDocs
        customer={{ id: customer.id, name: customer.name, email: customer.email }}
        company={account.company}
        lines={s.lines}
        suppliers={data.suppliers}
        dispatches={dispatches}
        period={all ? "tutto" : "12m"}
        noSetup={noSetup}
      />
      <section className="card mt-48" aria-labelledby="memoria">
        <h2 className="h3" id="memoria" style={{ marginTop: 0 }}>
          Memoria degli abbinamenti
        </h2>
        <p className="small muted">Come questo cliente chiama i tuoi articoli: lo impara Inordine dalle correzioni che confermi negli ordini.</p>
        <AliasList list={aliases.map((a) => ({ id: a.id, phrase: a.phrase, code: a.code }))} />
      </section>
    </>
  );
}
