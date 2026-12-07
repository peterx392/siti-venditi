import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { appConfig } from "@/lib/app-config";
import { site } from "@/lib/site";

/** Piani come tre tessere grandi: quella consigliata è nera. Prezzi e link vengono da site.ts e app-config.ts. */
export function Plans() {
  return (
    <div className="sv-plans">
      {site.pricing.plans.map((p, i) => {
        const checkout = p.checkoutEnv ? process.env[p.checkoutEnv] : undefined;
        const appPlan = appConfig.plans.find((a) => a.name === p.name);
        const href = appPlan ? `/abbonati?piano=${appPlan.id}` : checkout || `/contatti?piano=${encodeURIComponent(p.name)}`;
        return (
          <Reveal key={p.name} delay={i * 80}>
            <div className={`sv-plan ${p.highlighted ? "is-hl" : ""}`} style={{ height: "100%" }}>
              <div className="sv-plan-top">
                <h3 className="sv-h4">{p.name}</h3>
                {p.highlighted && p.badge ? <span className="sv-plan-badge">{p.badge}</span> : null}
              </div>
              <p className="sv-plan-desc">{p.description}</p>
              <p className="sv-plan-price">
                <span className="sv-plan-amount">{p.price}</span>
                <span className="sv-plan-per">{p.period} + IVA</span>
              </p>
              <ul>
                {p.features.map((f) => (
                  <li key={f}>
                    <Check size={16} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href={href} className={`sv-btn sv-btn--lg ${p.highlighted ? "sv-btn--white" : "sv-btn--dark"}`}>
                {appPlan ? `Attiva ${p.name}` : p.cta} <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
