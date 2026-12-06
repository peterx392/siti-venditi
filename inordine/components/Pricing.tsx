import { appConfig } from "@/lib/app-config";
import { Check } from "lucide-react";
import Link from "next/link";
import { site } from "@/lib/site";
import { Reveal } from "./Reveal";

export function Pricing() {
  return (
    <div className="pricing-grid">
      {site.pricing.plans.map((p, i) => {
        const checkout = p.checkoutEnv ? process.env[p.checkoutEnv] : undefined;
        const appPlan = appConfig.plans.find((a) => a.name === p.name);
          const href = appPlan ? `/abbonati?piano=${appPlan.id}` : checkout || `/contatti?piano=${encodeURIComponent(p.name)}`;
        return (
          <Reveal key={p.name} delay={i * 70}>
            <div className={`plan ${p.highlighted ? "plan-highlighted" : ""}`}>
              {p.highlighted && p.badge && <span className="plan-badge">{p.badge}</span>}
              <h3 className="plan-name">{p.name}</h3>
              <p className="plan-desc">{p.description}</p>
              <p className="plan-price">
                <span className="plan-amount">{p.price}</span>
                <span className="plan-period">{p.period}</span>
              </p>
              <ul className="plan-features">
                {p.features.map((f) => (
                  <li key={f}>
                    <Check size={16} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href={href} className={`btn ${p.highlighted ? "btn-primary" : "btn-secondary"} btn-block`}>
                {appPlan ? `Attiva ${p.name}` : p.cta}
              </Link>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

export function PricingNote() {
  return <p className="pricing-note muted small">{site.pricing.note}</p>;
}
