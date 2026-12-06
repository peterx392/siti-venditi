import { CreditCard } from "lucide-react";
import { PageHead } from "@/components/app/AppShell";
import { CompanyForm } from "@/components/app/CompanyForm";
import { ProductSettings } from "@/components/app/ProductSettings";
import { planOf, requireSubscriber, usage } from "@/lib/account";
import { appConfig } from "@/lib/app-config";

export const metadata = { title: "Impostazioni" };

const STATUS: Record<string, string> = {
  active: "Attivo",
  trialing: "In prova",
  past_due: "Pagamento in ritardo",
  canceled: "Disdetto",
};

export default async function Impostazioni({ searchParams }: { searchParams: Promise<{ errore?: string }> }) {
  const { account } = await requireSubscriber("/app/impostazioni");
  const { errore } = await searchParams;
  const plan = planOf(account);
  const rows = await Promise.all(
    Object.entries(plan?.limits ?? {}).map(async ([kind, limit]) => ({
      label: appConfig.limitLabels[kind] ?? kind,
      used: await usage(account.id, kind),
      limit,
    })),
  );

  return (
    <>
      <PageHead title="Impostazioni" intro="Dati dell'azienda, abbonamento e utilizzo del mese." />
      <div className="app-grid-2">
        <section className="card">
          <h2 className="h3">Azienda</h2>
          <CompanyForm company={account.company ?? ""} />
        </section>
        <section className="card">
          <h2 className="h3">Abbonamento</h2>
          <dl className="kv">
            <dt>Piano</dt>
            <dd>{plan?.name ?? "—"} · {plan?.priceLabel}/mese</dd>
            <dt>Stato</dt>
            <dd>{STATUS[account.status] ?? account.status}</dd>
            {account.current_period_end && (
              <>
                <dt>Rinnovo</dt>
                <dd>{new Date(account.current_period_end).toLocaleDateString("it-IT")}</dd>
              </>
            )}
          </dl>
          <h3 className="small strong mt-24">Utilizzo del mese</h3>
          <ul className="usage-list">
            {rows.map((r) => (
              <li key={r.label}>
                <span>{r.label}</span>
                <span className="tabular">
                  {r.used} / {r.limit}
                </span>
              </li>
            ))}
          </ul>
          {errore && <p className="alert alert-warn">Il portale di pagamento non è disponibile: scrivici per cambiare piano o disdire.</p>}
          <form action="/api/billing/portal" method="post" className="mt-24">
            <button className="btn btn-secondary">
              <CreditCard size={18} aria-hidden="true" /> Fatture, carta e disdetta
            </button>
          </form>
        </section>
        <ProductSettings account={account} />
      </div>
    </>
  );
}
