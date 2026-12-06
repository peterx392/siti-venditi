import { ArrowRight, Check, Minus, MoveRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { Pricing } from "@/components/Pricing";
import { Reveal } from "@/components/Reveal";
import { Extra } from "@/components/product/Extra";
import { HeroVisual } from "@/components/product/HeroVisual";
import { guides } from "@/lib/guides";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

const VERIFIED = "verificato al 6 dicembre 2026";

/** Regole, non statistiche: ognuna con riferimento e fonte (contratto §2, mossa 2). */
const regole = [
  {
    text: "Chi immette imballaggi sul mercato deve avere una dichiarazione UE di conformità, supportata da documentazione tecnica, per ogni unità o gruppo di unità di imballaggio.",
    ref: "Reg. (UE) 2025/40 · artt. 38-39, All. VII e VIII",
  },
  {
    text: "La dichiarazione riguarda l'imballaggio intero: tutti i componenti, anche quelli separabili, entrano nella stessa valutazione.",
    ref: "Reg. (UE) 2025/40 · art. 39",
  },
  {
    text: "Dichiarazione e documentazione tecnica si conservano 5 anni per gli imballaggi monouso e 10 anni per quelli riutilizzabili.",
    ref: "Reg. (UE) 2025/40 · conservazione dei documenti",
  },
  {
    text: "È fabbricante anche chi fa progettare o fabbricare l'imballaggio con il proprio nome o marchio commerciale.",
    ref: "Reg. (UE) 2025/40 · art. 3, punto 13",
  },
];

const mucchio = ["scheda_SCT6040_v3.pdf", "DoC_fornitore_2024.pdf", "listino_imballaggi.xlsx", "Re: dichiarazione nastri (4).eml", "foto_etichetta_cartone.jpg"];

const fa = [
  "Legge schede tecniche e dichiarazioni dei fornitori ed estrae materiali, componenti e date.",
  "Collega ogni documento al tuo codice articolo e tiene lo storico delle versioni.",
  "Ti mostra cosa manca, articolo per articolo, e scrive le richieste ai fornitori.",
  "Dà ai tuoi clienti un link o un QR per scaricare la documentazione.",
];

const nonFa = [
  "Non certifica che un imballaggio sia conforme.",
  "Non firma la dichiarazione al posto del fabbricante.",
  "Non sostituisce il consulente o il laboratorio: consegna loro un fascicolo ordinato.",
  "Non ti chiede di cambiare gestionale: basta un Excel o un CSV degli articoli.",
];

function SheetHead({ label, id, title, intro }: { label: string; id: string; title: string; intro?: ReactNode }) {
  return (
    <Reveal>
      <div className="sheet-head">
        <div>
          <span className="sheet-label">{label}</span>
          <h2 id={id} className="h2">
            {title}
          </h2>
        </div>
        {intro ? <p>{intro}</p> : <span />}
      </div>
    </Reveal>
  );
}

export default function Home() {
  const { hero, steps, pricing, finalCta } = site;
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
                {hero.title} <em className="accent-text">{hero.titleAccent}</em>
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

      <section className="section" style={{ paddingTop: 0 }} aria-label="Scegli il tuo caso">
        <div className="container bivio">
          <Reveal>
            <Link href="#come-funziona" className="cartella" data-tab="Vendo imballaggi">
              <p className="cartella-title">Sono un distributore</p>
              <p>Centinaia di articoli, decine di fornitori: un fascicolo per ogni codice e un link per i tuoi clienti.</p>
              <span className="link-arrow">
                Come funziona <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
          <Reveal delay={80}>
            <Link href="#quiz" className="cartella" data-tab="Compro con il mio marchio">
              <p className="cartella-title">Faccio stampare il mio marchio sugli imballaggi</p>
              <p>Il tuo fornitore ti ha parlato del PPWR? Scopri in 30 secondi se sei &quot;fabbricante&quot; e cosa ti serve.</p>
              <span className="link-arrow">
                Fai il test <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="sheet" aria-labelledby="regole-title">
        <div className="container">
          <SheetHead
            label="Cosa chiede il PPWR"
            id="regole-title"
            title="Quattro regole che cambiano il tuo archivio"
            intro={`Estratti in parole semplici, con il riferimento accanto. Date e articoli ${VERIFIED}.`}
          />
          <Reveal>
            <ol className="regole">
              {regole.map((r, i) => (
                <li key={r.ref + i} className="regola">
                  <span className="regola-n">{String(i + 1).padStart(2, "0")}</span>
                  <p className="regola-text">{r.text}</p>
                  <span className="regola-ref">
                    <strong>{r.ref}</strong>
                    {VERIFIED}
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section id="come-funziona" className="sheet" aria-labelledby="come-funziona-title">
        <div className="container">
          <SheetHead label="Come funziona" id="come-funziona-title" title="Dal mucchio di PDF al fascicolo" intro={steps.intro} />
          <Reveal>
            <div className="trasforma">
              <ul className="mucchio" aria-label="Esempio di documenti sparsi">
                {mucchio.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              <MoveRight className="freccia" size={32} aria-hidden="true" />
              <ol className="fasi">
                {steps.items.map((s, i) => (
                  <li key={s.title}>
                    <span className="fase-n">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="h3">{s.title}</h3>
                      <p>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
          <Reveal>
            <div className="mt-48">
              <Link href="/demo" className="btn btn-secondary">
                {hero.primaryCta} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="sheet" aria-labelledby="registro-title">
        <div className="container">
          <SheetHead
            label="Il perimetro"
            id="registro-title"
            title="Cosa fa Dichiaro, e cosa no"
            intro="Ti diciamo prima dove finisce il nostro lavoro: è il modo più semplice per fidarti del resto."
          />
          <Reveal>
            <div className="registro">
              <div className="fa">
                <h3>Fa</h3>
                <ul>
                  {fa.map((f) => (
                    <li key={f}>
                      <Check size={16} aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="nonfa">
                <h3>Non fa</h3>
                <ul>
                  {nonFa.map((f) => (
                    <li key={f}>
                      <Minus size={16} aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Extra />

      <section id="prezzi" className="sheet" aria-labelledby="prezzi-title">
        <div className="container">
          <SheetHead label="Prezzi" id="prezzi-title" title={pricing.title} intro={pricing.intro} />
          <p className="pricing-lead small">{pricing.note}</p>
          <Pricing />
        </div>
      </section>

      <section id="faq" className="sheet" aria-labelledby="faq-title">
        <div className="container">
          <SheetHead
            label="Domande"
            id="faq-title"
            title="Domande frequenti"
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
          <SheetHead label="Guide" id="guide-title" title="Guide pratiche sul PPWR" intro="Risposte chiare, con data di aggiornamento e fonti ufficiali." />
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
            <span className="sheet-label">La prova</span>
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
