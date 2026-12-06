import type { Account } from "@/lib/account";
import { ENGINES } from "@/lib/monitor";

export function ProductSettings({ account }: { account: Account }) {
  void account;
  return (
    <section className="card">
      <h2 className="h3">Assistenti misurati</h2>
      <ul className="usage-list">
        {ENGINES.filter((e) => e.id !== "prova").map((e) => (
          <li key={e.id}><span>{e.label}</span><span className={`badge ${e.enabled() ? "badge-ok" : "badge-neutral"}`}>{e.enabled() ? "Attivo" : "Non attivo"}</span></li>
        ))}
      </ul>
      <p className="field-hint mt-24">Ogni controllo pone le domande a tutti gli assistenti attivi, con ricerca web, come farebbe un cliente.</p>
    </section>
  );
}
