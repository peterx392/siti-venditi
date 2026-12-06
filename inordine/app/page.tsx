import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { Reveal } from "@/components/Reveal";
import { HeroVisual } from "@/components/product/HeroVisual";
import { Listino } from "@/components/product/Listino";
import { RoiCalculator } from "@/components/product/RoiCalculator";
import { guides } from "@/lib/guides";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

/** Un esempio concreto per ogni passaggio: lo stesso ordine che avanza nel registro. */
const examples = [
  "Da: acquisti@officine-demo.it · “Ordine sett. 50”",
  "“120 rotoli del solito nastro” → 120 · rotolo",
  "NST-4850 · sicuro (storico del cliente)",
  "Visto M.R. 08:14 → ordine in Easyfatt",
];

function SheetHead({ n, id, title, intro }: { n: string; id: string; title: string; intro?: ReactNode }) {
  return (
    <Reveal>
      <div className="sheet-head">
        <span className="sheet-num">N° {n}</span>
        <h2 id={id} className="h2">
          {title}
        </h2>
        {intro ? <p>{intro}</p> : <span />}
      </div>
    </Reveal>
  );
}

export default function Home() {
  const { hero, steps, features, pricing, finalCta } = site;
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <Reveal>
              <p className="eyebrow">{hero.eyebrow}</p>
            </Reveal>
            <Reveal delay={60}>
              <h1 className="display">
                {hero.title} <span className="accent-text">{hero.titleAccent}</span>
              </h1>
            </Reveal>
            <Reveal delay={120}>
              <p className="lead">{hero.subtitle}</p>
            </Reveal>
            <Reveal delay={180}>
              <div className="hero-ctas">
                <Link href="/demo" className="btn btn-primary btn-lg">
                  {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/contatti" className="btn btn-ghost btn-lg">
                  {hero.secondaryCta}
                </Link>
              </div>
            </Reveal>
            <Reveal delay={240}>
              <ul className="hero-proof">
                {hero.proof.map((p) => (
                  <li key={p}>
                    <Check size={16} aria-hidden="true" /> {p}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={150} className="hero-visual-wrap">
            <HeroVisual />
          </Reveal>
        </div>
      </section>

      <section className="sheet" aria-labelledby="costo">
        <div className="container">
          <SheetHead
            n="01"
            id="costo"
            title="Quanto ti costa oggi ricopiare gli ordini?"
            intro="Ogni cliente ordina a modo suo e qualcuno in ufficio ricopia. Metti i tuoi numeri: il conto è tuo, le ipotesi sono scritte sotto."
          />
          <RoiCalculator />
        </div>
      </section>

      <section id="come-funziona" className="sheet" aria-labelledby="come-funziona-title">
        <div className="container">
          <SheetHead n="02" id="come-funziona-title" title={steps.title} intro={steps.intro} />
          <Reveal>
            <table className="reg">
              <thead>
                <tr>
                  <th className="colhead">N°</th>
                  <th className="colhead">Passaggio</th>
                  <th className="colhead">Cosa succede</th>
                  <th className="colhead">Nel tuo ordine</th>
                </tr>
              </thead>
              <tbody>
                {steps.items.map((s, i) => (
                  <tr key={s.title}>
                    <td>{String(i + 1).padStart(2, "0")}</td>
                    <td className="reg-step">{s.title}</td>
                    <td className="muted">{s.text}</td>
                    <td>
                      <span className="reg-ex">{examples[i]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
          <Reveal>
            <div className="mt-48">
              <Link href="/demo" className="btn btn-secondary">
                Provalo con un tuo ordine <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="sheet" aria-labelledby="scheda">
        <div className="container">
          <SheetHead n="03" id="scheda" title={features.title} intro={features.intro} />
          <Reveal>
            <dl className="spec">
              {features.items.map((f) => (
                <div key={f.title} className="spec-row">
                  <dt>{f.title}</dt>
                  <dd>{f.text}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section id="prezzi" className="sheet" aria-labelledby="prezzi-title">
        <div className="container">
          <SheetHead n="04" id="prezzi-title" title={pricing.title} intro={pricing.intro} />
          <Listino />
          <p className="small muted mt-32">{pricing.note}</p>
        </div>
      </section>

      <section id="faq" className="sheet" aria-labelledby="faq-title">
        <div className="container">
          <SheetHead
            n="05"
            id="faq-title"
            title="Domande che ci fanno i titolari"
            intro={
              <>
                Non trovi la risposta? <Link href="/contatti">Scrivici</Link>: rispondiamo noi, da Bergamo, non un bot.
              </>
            }
          />
          <Faq items={site.faq} />
        </div>
      </section>

      <section className="sheet" aria-labelledby="guide-title">
        <div className="container">
          <SheetHead n="06" id="guide-title" title="Guide pratiche" intro="Risposte chiare, aggiornate e con le fonti. Gratis, senza registrazione." />
          <Reveal>
            <ol className="idx">
              {guides.map((g, i) => (
                <li key={g.slug}>
                  <Link href={`/guide/${g.slug}`}>
                    <span className="idx-n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="idx-title">
                      {g.title}
                      <span className="idx-desc">{g.description}</span>
                    </span>
                    <span className="idx-meta">{g.readingMinutes} min di lettura</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="section cta-section" aria-labelledby="cta-title">
        <div className="container cta-grid">
          <Reveal>
            <p className="eyebrow">N° 07 · Il pilota</p>
            <h2 id="cta-title" className="h2">
              {finalCta.title}
            </h2>
            <p className="lead">{finalCta.text}</p>
          </Reveal>
          <Reveal delay={100}>
            <div className="card form-card">
              <LeadForm topics={site.contact.topics} compact />
            </div>
          </Reveal>
        </div>
      </section>

      <JsonLd data={softwareSchema()} />
      <JsonLd data={faqSchema(site.faq)} />
    </>
  );
}
