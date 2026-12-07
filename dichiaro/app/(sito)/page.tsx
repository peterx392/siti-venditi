import { ArrowRight, Bell, Check, Layers, ListChecks, Mail, Minus, QrCode, ScanText } from "lucide-react";
import Link from "next/link";
import { FascicoloDemo } from "@/components/ed/FascicoloDemo";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { Plans } from "@/components/Plans";
import { Extra } from "@/components/product/Extra";
import { guides } from "@/lib/guides";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

const icons = { ScanText, Layers, ListChecks, Mail, QrCode, Bell } as const;

const VERIFIED = "verificato al 6 dicembre 2026";

/** Regole, non statistiche: ognuna con il riferimento accanto. */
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

const fatti = [
  {
    value: "1 per tipo",
    text: "Di imballaggio: dichiarazione di conformità per ogni unità o gruppo di unità, con tutti i componenti.",
    ref: "Reg. (UE) 2025/40 · art. 39",
  },
  {
    value: "5 o 10 anni",
    text: "Di conservazione dei documenti: 5 per gli imballaggi monouso, 10 per quelli riutilizzabili.",
    ref: "Reg. (UE) 2025/40 · conservazione",
  },
  {
    value: "Chi marchia",
    text: "È fabbricante: se un cliente fa stampare il suo logo sull'imballaggio, gli obblighi principali sono suoi.",
    ref: "Reg. (UE) 2025/40 · art. 3",
  },
];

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

/** Le quattro scene di "Come funziona": un articolo d'esempio con dati fittizi. */
function Panels() {
  const { items } = site.steps;
  const copy = (i: number) => (
    <div className="dx-step-copy">
      <span className="dx-mono">Passo {String(i + 1).padStart(2, "0")}</span>
      <h3>{items[i].title}</h3>
      <p>{items[i].text}</p>
    </div>
  );
  return (
    <div className="dx-stage">
      <div className="dx-panel" data-tab="Caricati · 5 file">
        {copy(0)}
        <p className="dx-panel-big">I documenti che hai già, così come sono.</p>
        <ul className="dx-kv">
          {["scheda_SCT6040_v3.pdf", "DoC_fornitore_2024.pdf", "listino_imballaggi.xlsx", "Re: dichiarazione nastri (4).eml", "foto_etichetta_bobina.jpg"].map((f) => (
            <li key={f}>
              <span className="file">{f}</span>
              <span className="dx-pill">caricato</span>
            </li>
          ))}
        </ul>
        <p className="dx-panel-foot dx-mono">Esempio · nomi di file fittizi</p>
      </div>
      <div className="dx-panel" data-tab="Lettura · scheda_SCT6040_v3.pdf">
        {copy(1)}
        <p className="dx-panel-big">Dalla scheda, i campi che servono.</p>
        <ul className="dx-kv">
          <li>
            <span>Articolo</span>
            <span className="file">SCT-6040</span>
          </li>
          <li>
            <span>Materiale</span>
            <span>cartone doppia onda</span>
          </li>
          <li>
            <span>Contatto con alimenti</span>
            <span>no</span>
          </li>
          <li>
            <span>Fornitore</span>
            <span>Cartotecnica Esempio</span>
          </li>
        </ul>
        <p className="dx-panel-foot dx-mono">Collegato al tuo codice articolo</p>
      </div>
      <div className="dx-panel" data-tab="Fascicolo · SCT-6040">
        {copy(2)}
        <p className="dx-panel-big">Presente, da verificare, da chiedere.</p>
        <ul className="dx-kv">
          <li>
            <span>Dichiarazione del fornitore</span>
            <span className="dx-pill ok">presente</span>
          </li>
          <li>
            <span>Documentazione tecnica</span>
            <span className="dx-pill ok">presente</span>
          </li>
          <li>
            <span>Logo del cliente stampato</span>
            <span className="dx-pill">nota</span>
          </li>
          <li>
            <span>Sostanze e metalli pesanti</span>
            <span className="dx-pill todo">da chiedere</span>
          </li>
        </ul>
        <p className="dx-panel-foot dx-mono">Email al fornitore già scritta · sollecito tra 7 giorni</p>
      </div>
      <div className="dx-panel" data-tab="Link per il cliente">
        {copy(3)}
        <p className="dx-panel-big">Un link per chi ti compra, senza telefonate.</p>
        <ul className="dx-kv">
          <li>
            <span>Fascicolo SCT-6040</span>
            <QrCode size={22} aria-hidden="true" />
          </li>
          <li>
            <span>Documenti</span>
            <span>4</span>
          </li>
          <li>
            <span>Link per il cliente</span>
            <span className="dx-pill dark">attivo</span>
          </li>
          <li>
            <span>Revoca</span>
            <span>quando vuoi</span>
          </li>
        </ul>
        <p className="dx-panel-foot dx-mono">Sola lettura · esempio con dati fittizi</p>
      </div>
    </div>
  );
}

export default function Home() {
  const { hero, steps, features, pricing, finalCta } = site;

  return (
    <>
      <section className="dx-hero" aria-labelledby="titolo">
        <div className="dx-wrap">
          <div className="dx-hero-ref dx-mono">
            <span>
              <b>Reg. (UE) 2025/40</b> · in applicazione dal 12 agosto 2026
            </span>
            <span>Il fascicolo PPWR per chi vende imballaggi</span>
          </div>
          <div className="dx-hero-grid">
            <div>
              <h1 id="titolo" className="dx-h1 dx-pre">
                <span className="dx-line-mask" style={{ display: "block" }}>
                  <span style={{ display: "block" }}>{hero.title}</span>
                </span>
                <span className="dx-line-mask" style={{ display: "block" }}>
                  <span style={{ display: "block" }}>
                    <em>{hero.titleAccent}</em>
                  </span>
                </span>
              </h1>
              <p className="dx-lead dx-pre" data-dx-fade="">
                {hero.subtitle}
              </p>
              <div className="sv-actions dx-actions dx-pre" data-dx-fade="">
                <Link href="/demo" className="sv-btn sv-btn--kraft sv-btn--lg">
                  {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/contatti" className="sv-btn sv-btn--line sv-btn--lg">
                  {hero.secondaryCta}
                </Link>
              </div>
              <ul className="dx-proof dx-pre" data-dx-fade="">
                {hero.proof.map((p) => (
                  <li key={p}>
                    <Check size={16} aria-hidden="true" /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <FascicoloDemo />
          </div>
        </div>
      </section>

      <section className="dx-section" aria-labelledby="numeri-title">
        <div className="dx-wrap">
          <div className="dx-head">
            <p className="dx-tab">
              <b>01</b> Il PPWR in tre numeri
            </p>
            <h2 id="numeri-title" className="dx-h2" data-dx-split="">
              Dal 12 agosto 2026 servono documenti, <em>non promesse</em>
            </h2>
            <p>{site.problem.intro}</p>
          </div>
          <div className="dx-facts" role="list">
            {fatti.map((f, i) => (
              <div key={f.value} className="dx-fact" role="listitem" data-dx-in={i}>
                <strong>{f.value}</strong>
                <p>{f.text}</p>
                <span className="dx-ref">{f.ref}</span>
              </div>
            ))}
          </div>
          <p className="dx-statement" data-dx-words="" style={{ marginTop: "clamp(96px, 12vw, 168px)" }}>
            Per un distributore con centinaia di articoli e decine di fornitori, <em>il difficile è tenere tutto in ordine.</em>
          </p>
        </div>
      </section>

      <section className="dx-section" style={{ paddingTop: 0 }} aria-label="Scegli il tuo caso">
        <div className="dx-wrap dx-paths">
          <Link href="#come-funziona" className="dx-path" data-tab="Vendo imballaggi" data-dx-file="">
            <h2>Sono un distributore</h2>
            <p>Centinaia di articoli, decine di fornitori: un fascicolo per ogni codice e un link per i tuoi clienti.</p>
            <span className="dx-go">
              Come funziona <ArrowRight size={20} aria-hidden="true" />
            </span>
          </Link>
          <Link href="#quiz" className="dx-path dx-path--dark" data-tab="Compro con il mio marchio" data-dx-file="">
            <h2>Faccio stampare il mio marchio sugli imballaggi</h2>
            <p>Il tuo fornitore ti ha parlato del PPWR? Scopri in 30 secondi se sei &quot;fabbricante&quot; e cosa ti serve.</p>
            <span className="dx-go">
              Fai il test <ArrowRight size={20} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      <section className="dx-section dx-tinted" aria-labelledby="regole-title">
        <div className="dx-wrap">
          <div className="dx-head">
            <p className="dx-tab">
              <b>02</b> Cosa chiede il PPWR
            </p>
            <h2 id="regole-title" className="dx-h2" data-dx-split="">
              Quattro regole che cambiano <em>il tuo archivio</em>
            </h2>
            <p>Estratti in parole semplici, con il riferimento accanto. Date e articoli {VERIFIED}.</p>
          </div>
          <ol className="dx-rules">
            {regole.map((r, i) => (
              <li key={r.ref + i}>
                <span className="n" aria-hidden="true">
                  {i + 1}
                </span>
                <p>{r.text}</p>
                <span className="ref">
                  <strong>{r.ref}</strong>
                  {VERIFIED}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="come-funziona" className="dx-steps dx-section" aria-labelledby="come-funziona-title">
        <div className="dx-wrap">
          <div className="dx-head" style={{ marginBottom: 0 }}>
            <p className="dx-tab">
              <b>03</b> Come funziona
            </p>
            <h2 id="come-funziona-title" className="dx-h2" data-dx-split="">
              {steps.title}
            </h2>
            <p>{steps.intro}</p>
          </div>
          <div className="dx-steps-track">
            <div className="dx-steps-sticky">
              <div className="dx-steps-col">
                <span className="dx-steps-bar" aria-hidden="true" />
                <ol className="dx-steps-list">
                  {steps.items.map((s, i) => (
                    <li key={s.title}>
                      <span className="n dx-mono">Passo {String(i + 1).padStart(2, "0")}</span>
                      <h3>{s.title}</h3>
                      <p>{s.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
              <Panels />
            </div>
          </div>
          <div className="sv-actions" style={{ marginTop: 48 }}>
            <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg">
              {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="dx-section dx-dark dx-on-dark" aria-labelledby="registro-title">
        <div className="dx-wrap">
          <div className="dx-head">
            <p className="dx-tab">
              <b>04</b> Il perimetro
            </p>
            <h2 id="registro-title" className="dx-h2" data-dx-split="">
              Cosa fa Dichiaro, <em>e cosa no</em>
            </h2>
            <p>Ti diciamo prima dove finisce il nostro lavoro: è il modo più semplice per fidarti del resto.</p>
          </div>
          <div className="dx-scope">
            <div data-dx-in="0">
              <h3>Fa</h3>
              <ul>
                {fa.map((f) => (
                  <li key={f}>
                    <Check size={20} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div data-dx-in="1">
              <h3>Non fa</h3>
              <ul>
                {nonFa.map((f) => (
                  <li key={f}>
                    <Minus size={20} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="dx-section" aria-labelledby="scheda">
        <div className="dx-wrap">
          <div className="dx-head">
            <p className="dx-tab">
              <b>05</b> Cosa sa fare
            </p>
            <h2 id="scheda" className="dx-h2" data-dx-split="">
              {features.title}
            </h2>
            <p>{features.intro}</p>
          </div>
          <ul className="dx-features">
            {features.items.map((f, i) => {
              const Icon = icons[f.icon as keyof typeof icons] ?? Check;
              return (
                <li key={f.title} data-dx-in={i % 3}>
                  <div className="i">
                    <Icon size={24} aria-hidden="true" />
                    <span>{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <Extra />

      <section id="prezzi" className="dx-section" aria-labelledby="prezzi-title">
        <div className="dx-wrap">
          <div className="dx-head">
            <p className="dx-tab">
              <b>06</b> Prezzi · IVA esclusa
            </p>
            <h2 id="prezzi-title" className="dx-h2" data-dx-split="">
              {pricing.title}
            </h2>
            <p>{pricing.intro}</p>
          </div>
          <Plans />
          <p className="sv-small sv-plans-note">{pricing.note}</p>
        </div>
      </section>

      <section id="faq" className="dx-section dx-tinted" aria-labelledby="faq-title">
        <div className="dx-wrap sv-faq-grid">
          <div>
            <p className="dx-tab" style={{ marginBottom: 20 }}>
              <b>07</b> Domande
            </p>
            <h2 id="faq-title" className="dx-h2" data-dx-split="">
              Domande <em>frequenti</em>
            </h2>
            <p className="sv-lead" style={{ marginTop: 24 }}>
              Non trovi la risposta? <Link href="/contatti">Scrivici</Link>: rispondiamo noi, da Bergamo, non un bot.
            </p>
          </div>
          <Faq items={site.faq} />
        </div>
      </section>

      <section className="dx-section" aria-labelledby="guide-title">
        <div className="dx-wrap">
          <div className="dx-head">
            <p className="dx-tab">
              <b>08</b> Guide
            </p>
            <h2 id="guide-title" className="dx-h2" data-dx-split="">
              Guide pratiche <em>sul PPWR</em>
            </h2>
            <p>Risposte chiare, con data di aggiornamento e fonti ufficiali.</p>
          </div>
          <ol className="sv-links">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link href={`/guide/${g.slug}`}>
                  <span className="sv-links-title">
                    {g.title}
                    <span className="sv-links-desc">{g.description}</span>
                  </span>
                  <span className="sv-links-meta">{g.readingMinutes} min di lettura</span>
                  <span className="sv-arrow" aria-hidden="true">
                    <ArrowRight size={20} />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="dx-section" style={{ paddingTop: 0 }} aria-labelledby="cta-title">
        <div className="dx-wrap" style={{ paddingTop: 30 }}>
          <div className="sv-cta dx-cta" data-dx-file="">
            <div>
              <p className="sv-label" style={{ color: "var(--forest-muted)", marginBottom: 20 }}>
                La prova
              </p>
              <h2 id="cta-title" className="sv-h2">
                {finalCta.title}
              </h2>
              <p className="sv-lead">{finalCta.text}</p>
            </div>
            <div className="sv-cta-form">
              <LeadForm topics={site.contact.topics} compact />
            </div>
          </div>
        </div>
      </section>

      <JsonLd data={softwareSchema()} />
      <JsonLd data={faqSchema(site.faq)} />
    </>
  );
}
