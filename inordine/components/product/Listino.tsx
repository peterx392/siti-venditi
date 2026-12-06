import { appConfig } from "@/lib/app-config";
import { Check } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";

/** Prezzi come listino tecnico (contratto §2, mossa 6): setup e pilota in testa, piani come colonne di una tabella. */
export function Listino() {
  return (
    <Reveal>
      <div className="listino-pre">
        <div>
          <span>Avvio assistito, facoltativo: colleghiamo la casella e tariamo l&apos;abbinamento sui tuoi ordini</span>
          <strong>990 €</strong>
        </div>
        <div>
          <span>Abbonamento online senza vincoli: parti subito e disdici quando vuoi dall&apos;area clienti</span>
          <strong>mese per mese</strong>
        </div>
      </div>
      <div className="listino">
        {site.pricing.plans.map((p) => {
          const checkout = p.checkoutEnv ? process.env[p.checkoutEnv] : undefined;
          const appPlan = appConfig.plans.find((a) => a.name === p.name);
          const href = appPlan ? `/abbonati?piano=${appPlan.id}` : checkout || `/contatti?piano=${encodeURIComponent(p.name)}`;
          return (
            <div key={p.name} className={`listino-col ${p.highlighted ? "is-hl" : ""}`}>
              {p.highlighted && p.badge && <span className="plan-badge">{p.badge}</span>}
              <h3 className="h3" style={{ margin: 0 }}>
                {p.name}
              </h3>
              <p className="muted small" style={{ margin: "6px 0 0" }}>
                {p.description}
              </p>
              <p className="listino-price">
                {p.price} <small>{p.period} + IVA</small>
              </p>
              <ul>
                {p.features.map((f) => (
                  <li key={f}>
                    <Check size={15} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href={href} className={`btn ${p.highlighted ? "btn-primary" : "btn-secondary"} btn-block`}>
                {appPlan ? `Attiva ${p.name}` : p.cta}
              </Link>
            </div>
          );
        })}
      </div>
    </Reveal>
  );
}
