import { ArrowRight, Bell, Check, Layers, ListChecks, Mail, Minus, QrCode, ScanText } from "lucide-react";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { Plans } from "@/components/Plans";
import { Reveal } from "@/components/Reveal";
import { Facts, Head, Rail, Stack, TwoTone, type StackItem, type TileData } from "@/components/Sv";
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

/** Un articolo d'esempio (dati fittizi) che attraversa la pagina. */
const tiles: TileData[] = [
  {
    tone: "t1",
    label: "Scheda tecnica",
    title: "Legge le schede dei fornitori",
    body: (
      <>
        <p className="mono sv-mini-muted">scheda_SCT6040_v3.pdf</p>
        <div className="sv-mini-row" style={{ marginTop: 8 }}><span className="sv-mini-muted">Materiale</span><span>cartone doppia onda</span></div>
        <div className="sv-mini-row"><span className="sv-mini-muted">Componenti</span><span>3</span></div>
      </>
    ),
  },
  {
    tone: "ink",
    label: "Collegamento",
    title: "Ogni documento al suo codice",
    body: (
      <>
        <p className="mono">DoC_fornitore_2024.pdf</p>
        <p className="sv-mini-muted" style={{ margin: "6px 0" }}>collegato a</p>
        <p className="mono" style={{ fontWeight: 600 }}>SCT-6040 · Scatola 60×40×40</p>
      </>
    ),
  },
  {
    tone: "t2",
    label: "Componenti",
    title: "L'imballaggio intero, non un pezzo",
    body: (
      <>
        <div className="sv-mini-row"><span>Cartone</span><span className="sv-tag sv-tag--ok">presente</span></div>
        <div className="sv-mini-row"><span>Colla d&apos;amido</span><span className="sv-tag sv-tag--ok">presente</span></div>
        <div className="sv-mini-row"><span>Inchiostri</span><span className="sv-tag sv-tag--ok">presente</span></div>
      </>
    ),
  },
  {
    tone: "t4",
    label: "Cosa manca",
    title: "I vuoti, articolo per articolo",
    body: (
      <>
        <p>Dati su sostanze e metalli pesanti</p>
        <span className="sv-tag sv-tag--warn" style={{ marginTop: 8 }}>da chiedere</span>
      </>
    ),
  },
  {
    tone: "t3",
    label: "Fornitori",
    title: "Le richieste, già scritte",
    body: (
      <>
        <p className="sv-mini-muted">A: Cartotecnica Esempio</p>
        <p style={{ fontWeight: 600, margin: "4px 0" }}>Documentazione PPWR · SCT-6040</p>
        <p className="sv-mini-muted">sollecito automatico tra 7 giorni</p>
      </>
    ),
  },
  {
    tone: "t1",
    label: "Clienti",
    title: "Un link per chi ti compra",
    body: (
      <>
        <div className="sv-mini-row"><span>Fascicolo SCT-6040</span><QrCode size={18} aria-hidden="true" /></div>
        <div className="sv-mini-row"><span className="sv-mini-muted">4 documenti</span><span>Scarica</span></div>
      </>
    ),
  },
];

const visuals = [
  <div key="v1" className="sv-mini">
    <div className="sv-mini-row"><span style={{ fontWeight: 600 }}>Caricati</span><span className="sv-tag">5 file</span></div>
    <div className="sv-mini-row mono"><span>scheda_SCT6040_v3.pdf</span></div>
    <div className="sv-mini-row mono"><span>DoC_fornitore_2024.pdf</span></div>
    <div className="sv-mini-row mono"><span>listino_imballaggi.xlsx</span></div>
    <div className="sv-mini-row mono"><span>Re: dichiarazione nastri (4).eml</span></div>
  </div>,
  <div key="v2" className="sv-mini">
    <p className="mono sv-mini-muted" style={{ marginBottom: 10 }}>scheda_SCT6040_v3.pdf</p>
    <div className="sv-mini-row"><span className="sv-mini-muted">Articolo</span><span className="mono">SCT-6040</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Materiale</span><span>cartone doppia onda</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Contatto alimenti</span><span>no</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Fornitore</span><span>Cartotecnica Esempio</span></div>
  </div>,
  <div key="v3" className="sv-mini">
    <div className="sv-mini-row"><span>Dichiarazione del fornitore</span><span className="sv-tag sv-tag--ok">presente</span></div>
    <div className="sv-mini-row"><span>Documentazione tecnica</span><span className="sv-tag sv-tag--ok">presente</span></div>
    <div className="sv-mini-row"><span>Logo del cliente stampato</span><span className="sv-tag">nota</span></div>
    <div className="sv-mini-row"><span>Sostanze e metalli pesanti</span><span className="sv-tag sv-tag--warn">da chiedere</span></div>
  </div>,
  <div key="v4" className="sv-mini">
    <div className="sv-mini-row"><span style={{ fontWeight: 600 }}>Fascicolo SCT-6040</span><QrCode size={20} aria-hidden="true" /></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Documenti</span><span>4</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Link per il cliente</span><span className="sv-tag sv-tag--accent">attivo</span></div>
  </div>,
];

export default function Home() {
  const { hero, steps, features, pricing, finalCta } = site;
  const stack: StackItem[] = steps.items.map((s, i) => ({
    title: s.title,
    text: s.text,
    tone: (["t1", "t4", "t2", "ink"] as const)[i % 4],
    visual: visuals[i],
  }));

  return (
    <>
      <section className="sv-hero" aria-labelledby="titolo">
        <div className="sv-wrap">
          <p className="sv-kicker">{hero.eyebrow}</p>
          <h1 id="titolo" className="sv-h1 sv-rise is-now" style={{ maxWidth: "15ch" }}>
            <TwoTone a={hero.title} b={hero.titleAccent} />
          </h1>
          <div className="sv-hero-foot">
            <div>
              <p className="sv-lead">{hero.subtitle}</p>
              <ul className="sv-proof">
                {hero.proof.map((p) => (
                  <li key={p}>
                    <Check size={16} aria-hidden="true" /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="sv-actions">
              <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg">
                {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/contatti" className="sv-btn sv-btn--light sv-btn--lg">
                {hero.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
        <Rail tiles={tiles} label="Un articolo d'esempio, dalla scheda del fornitore al link per il cliente" note="Esempi con nomi e dati fittizi." />
      </section>

      <section className="sv-section" aria-label="Il PPWR in tre numeri">
        <div className="sv-wrap">
          <Facts
            label="Il PPWR in tre numeri"
            items={[
              { value: "1 per tipo", text: "Di imballaggio: dichiarazione di conformità per ogni unità o gruppo di unità, con tutti i componenti. Reg. (UE) 2025/40, art. 39." },
              { value: "5 o 10 anni", text: "Di conservazione dei documenti: 5 per gli imballaggi monouso, 10 per quelli riutilizzabili." },
              { value: "Chi marchia", text: "È fabbricante: se un cliente fa stampare il suo logo sull'imballaggio, gli obblighi principali sono suoi. Reg. (UE) 2025/40, art. 3." },
            ]}
          />
        </div>
      </section>

      <section className="sv-section--tight" style={{ paddingTop: 0 }} aria-label="Il problema">
        <div className="sv-wrap">
          <p className="sv-statement" data-sv-words>
            <TwoTone
              a="Dal 12 agosto 2026 servono documenti, non promesse."
              b="Per un distributore con centinaia di articoli e decine di fornitori, il difficile è tenere tutto in ordine."
            />
          </p>
        </div>
      </section>

      <section className="sv-section" style={{ paddingTop: 0 }} aria-label="Scegli il tuo caso">
        <div className="sv-wrap sv-duo">
          <Reveal>
            <Link href="#come-funziona" className="sv-big-tile" data-tone="t2" style={{ height: "100%" }}>
              <p className="sv-label" style={{ color: "inherit", opacity: 0.8 }}>Vendo imballaggi</p>
              <h2 className="sv-h3">Sono un distributore</h2>
              <p>Centinaia di articoli, decine di fornitori: un fascicolo per ogni codice e un link per i tuoi clienti.</p>
              <span className="sv-arrow" aria-hidden="true">
                <ArrowRight size={22} />
              </span>
            </Link>
          </Reveal>
          <Reveal delay={80}>
            <Link href="#quiz" className="sv-big-tile" data-tone="ink" style={{ height: "100%" }}>
              <p className="sv-label" style={{ color: "inherit", opacity: 0.8 }}>Compro con il mio marchio</p>
              <h2 className="sv-h3">Faccio stampare il mio marchio sugli imballaggi</h2>
              <p>Il tuo fornitore ti ha parlato del PPWR? Scopri in 30 secondi se sei &quot;fabbricante&quot; e cosa ti serve.</p>
              <span className="sv-arrow" aria-hidden="true">
                <ArrowRight size={22} />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="sv-section sv-section--gray" aria-labelledby="regole-title">
        <div className="sv-wrap">
          <Head
            id="regole-title"
            label="Cosa chiede il PPWR"
            title="Quattro regole che cambiano il tuo archivio"
            intro={`Estratti in parole semplici, con il riferimento accanto. Date e articoli ${VERIFIED}.`}
          />
          <Reveal>
            <ol className="sv-rows">
              {regole.map((r, i) => (
                <li key={r.ref + i}>
                  <span className="sv-rows-n">{String(i + 1).padStart(2, "0")}</span>
                  <p className="sv-rows-text">{r.text}</p>
                  <span className="sv-rows-meta">
                    <strong>{r.ref}</strong>
                    {VERIFIED}
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section id="come-funziona" className="sv-section" aria-labelledby="come-funziona-title">
        <div className="sv-wrap">
          <Head id="come-funziona-title" label="Come funziona" title={steps.title} intro={steps.intro} />
          <Stack items={stack} />
          <Reveal>
            <div className="sv-actions" style={{ marginTop: 48 }}>
              <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg">
                {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="sv-section" style={{ paddingTop: 0 }} aria-labelledby="registro-title">
        <div className="sv-wrap">
          <Head
            id="registro-title"
            label="Il perimetro"
            title="Cosa fa Dichiaro, e cosa no"
            intro="Ti diciamo prima dove finisce il nostro lavoro: è il modo più semplice per fidarti del resto."
          />
          <div className="sv-duo">
            <Reveal>
              <div className="sv-scope" data-tone="t1">
                <h3 className="sv-h3">Fa</h3>
                <ul>
                  {fa.map((f) => (
                    <li key={f}>
                      <Check size={20} aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="sv-scope" data-tone="ink">
                <h3 className="sv-h3">Non fa</h3>
                <ul>
                  {nonFa.map((f) => (
                    <li key={f}>
                      <Minus size={20} aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="sv-section sv-section--gray" aria-labelledby="scheda">
        <div className="sv-wrap">
          <Head id="scheda" label="Cosa sa fare" title={features.title} intro={features.intro} />
          <ul className="sv-grid">
            {features.items.map((f, i) => {
              const Icon = icons[f.icon as keyof typeof icons] ?? Check;
              return (
                <li key={f.title}>
                  <Reveal delay={(i % 3) * 70}>
                    <span className="sv-grid-icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <h3 className="sv-h4">{f.title}</h3>
                    <p>{f.text}</p>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <Extra />

      <section id="prezzi" className="sv-section" style={{ paddingTop: 0 }} aria-labelledby="prezzi-title">
        <div className="sv-wrap">
          <Head id="prezzi-title" label="Prezzi" title={pricing.title} intro={pricing.intro} />
          <Plans />
          <p className="sv-small sv-plans-note">{pricing.note}</p>
        </div>
      </section>

      <section id="faq" className="sv-section sv-section--gray" aria-labelledby="faq-title">
        <div className="sv-wrap sv-faq-grid">
          <Reveal>
            <p className="sv-label" style={{ marginBottom: 16 }}>Domande</p>
            <h2 id="faq-title" className="sv-h2">
              Domande frequenti
            </h2>
            <p className="sv-lead">
              Non trovi la risposta? <Link href="/contatti">Scrivici</Link>: rispondiamo noi, da Bergamo, non un bot.
            </p>
          </Reveal>
          <Faq items={site.faq} />
        </div>
      </section>

      <section className="sv-section" aria-labelledby="guide-title">
        <div className="sv-wrap">
          <Head id="guide-title" label="Guide" title="Guide pratiche sul PPWR" intro="Risposte chiare, con data di aggiornamento e fonti ufficiali." />
          <Reveal>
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
          </Reveal>
        </div>
      </section>

      <section className="sv-section" style={{ paddingTop: 0 }} aria-labelledby="cta-title">
        <div className="sv-wrap">
          <Reveal>
            <div className="sv-cta">
              <div>
                <p className="sv-label" style={{ color: "var(--sv-on-ink-muted)", marginBottom: 20 }}>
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
          </Reveal>
        </div>
      </section>

      <JsonLd data={softwareSchema()} />
      <JsonLd data={faqSchema(site.faq)} />
    </>
  );
}
