import type { Account } from "@/lib/account";
import { KNOWLEDGE_DATE } from "@/lib/ppwr";

export function ProductSettings({ account }: { account: Account }) {
  return (
    <section className="card">
      <h2 className="h3">Riferimenti normativi</h2>
      <p className="small muted">
        Le verifiche di Dichiaro usano fatti sul Regolamento (UE) 2025/40 controllati al {KNOWLEDGE_DATE}. Quando escono nuovi atti (decreto sanzioni, atti
        delegati) aggiorniamo la base e lo segnaliamo in panoramica. {account.company ? `Le richieste ai fornitori sono firmate ${account.company}.` : "Inserisci la ragione sociale: la usiamo per firmare le richieste ai fornitori."}
      </p>
    </section>
  );
}
