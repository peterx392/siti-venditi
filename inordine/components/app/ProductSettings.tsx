import type { Account } from "@/lib/account";
import { absoluteUrl } from "@/lib/url";
import { PreferencesForm } from "./PreferencesForm";

export function ProductSettings({ account }: { account: Account }) {
  const s = (account.settings ?? {}) as { minutes_per_order?: number; inbound_key?: string };
  return (
    <section className="card">
      <h2 className="h3">Ordini via email</h2>
      <PreferencesForm
        pro={account.plan === "pro"}
        minutes={s.minutes_per_order ?? 7}
        inboundUrl={s.inbound_key ? absoluteUrl(`/api/inbound?chiave=${s.inbound_key}`) : null}
      />
    </section>
  );
}
