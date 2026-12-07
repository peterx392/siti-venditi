import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TrackForms } from "@/components/app/Track";
import { findAccount, isActive } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { getSession } from "@/lib/session";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Scegli il piano",
  robots: { index: false, follow: false },
  alternates: { canonical: "/abbonati" },
};

export default async function Abbonati({ searchParams }: { searchParams: Promise<{ errore?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/accedi?next=/abbonati");
  const account = await findAccount(session.uid);
  if (isActive(account)) redirect("/app");
  const { errore } = await searchParams;

  return (
    <section className="section auth-page">
      <div className="container">
        <p className="eyebrow">Ultimo passo</p>
        <h1 className="h2">Scegli il piano e apri l&apos;app</h1>
        <p className="lead narrow">
          Pagamento mensile con Stripe, disdici quando vuoi dall&apos;area clienti. Prezzi IVA esclusa. Accesso con {session.email}.
        </p>
        {errore && (
          <p className="alert alert-warn" role="alert">
            I pagamenti non sono ancora attivi. Scrivici e ti attiviamo a mano.
          </p>
        )}
        <div className="pick-grid">
          {appConfig.plans.map((p) => (
            <form key={p.id} action="/api/billing/checkout" method="post" data-track="piano_scelto" className={`pick ${p.recommended ? "pick-reco" : ""}`}>
              <input type="hidden" name="plan" value={p.id} />
              <div className="pick-head">
                <h2 className="h3">{p.name}</h2>
                {p.recommended && <span className="badge badge-ok">{p.recommended}</span>}
              </div>
              <p className="pick-price">
                <span className="tabular">{p.priceLabel}</span> <span className="muted small">/mese</span>
              </p>
              <p className="small muted">{p.summary}</p>
              <ul className="pick-list">
                {p.bullets.map((b) => (
                  <li key={b}>
                    <Check size={16} aria-hidden="true" /> {b}
                  </li>
                ))}
              </ul>
              <button className={`btn ${p.recommended ? "btn-primary" : "btn-secondary"} btn-block`}>Abbonati a {p.name}</button>
            </form>
          ))}
        </div>
        <div className="small muted mt-32">
          Ti serve di più? <Link href="/contatti">Scrivici</Link> per un piano su misura. Hai sbagliato account?{" "}
          <form action="/api/auth/esci" method="post" className="inline-form">
            <button className="link-button">Esci</button>
          </form>
        </div>
        <p className="small muted">{site.name} è un servizio di {site.legal.company}.</p>
        <TrackForms />
      </div>
    </section>
  );
}
