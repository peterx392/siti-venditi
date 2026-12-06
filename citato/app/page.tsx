import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Pricing, PricingNote } from "@/components/Pricing";
import { Reveal } from "@/components/Reveal";
import { HeroVisual } from "@/components/product/HeroVisual";
import { guides } from "@/lib/guides";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

const profili = [
  {
    nome: "Attività locale",
    q: "Dove mangio un buon sushi a Bergamo?",
    checks: ["Scheda Google completa e coerente", "Recensioni recenti, con risposta", "Guide e portali della città"],
  },
  {
    nome: "Brand ed e-commerce",
    q: "Una crema solare per pelle sensibile sotto i 20 €?",
    checks: ["Schede prodotto con dati e recensioni", "Articoli \"i migliori…\" e marketplace", "Video che rispondono alle domande"],
  },
  {
    nome: "Azienda B2B",
    q: "Fornitori affidabili di imballaggi in Lombardia?",
    checks: ["Pagine per categoria e città servite", "Directory e associazioni di settore", "Guide tecniche citabili, con dati"],
  },
];

/** Indice di esempio: nomi e conteggi fittizi, dichiarati come tali (vincolo del brief). */
const classifica = [
  { nome: "Pizzeria Esempio Uno", conta: "11 su 12" },
  { nome: "Forno Esempio Due", conta: "8 su 12" },
  { nome: "Pizzeria Esempio Tre", conta: "6 su 12" },
  { nome: "Trattoria Esempio Quattro", conta: "4 su 12" },
];

/** Dati di terzi: piccoli, con la fonte da cui li abbiamo presi (contratto, bacheca). */
const dati = [
  {
    v: "43%",
    t: "delle ricerche Google con una risposta AI finisce senza clic, contro il 34% di quelle senza.",
    fonte: "Semrush, riportato da HubSpot",
    url: "https://blog.hubspot.com/marketing/seo-ai-trends",
  },
  {
    v: "82-84%",
    t: "delle citazioni dei modelli linguistici arriva da fonti esterne al brand.",
    fonte: "Muck Rack, riportato da Agenda Digitale",
    url: "https://www.agendadigitale.eu/?p=287379",
  },
  {
    v: "40-60%",
    t: "di variazione mensile delle citazioni sulle piattaforme AI.",
    fonte: "Profound, riportato da Trustmary",
    url: "https://trustmary.com/blog/best-ai-search-visibility-tools/",
  },
];

function SheetHead({ label, id, title, intro }: { label: string; id: string; title: ReactNode; intro?: ReactNode }) {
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
  const { hero, steps, pricing } = site;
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

      <section className="sheet" aria-labelledby="per-chi">
        <div className="container">
          <SheetHead
            label="Per chi"
            id="per-chi"
            title="Le AI non pescano dalle stesse fonti per tutti"
            intro="Per una pizzeria contano recensioni e mappe, per un brand marketplace e video, per un'azienda B2B directory e guide tecniche. Cambiamo domande e azioni in base a chi sei."
          />
          <div className="rassegna">
            {profili.map((p, i) => (
              <Reveal key={p.nome} delay={i * 80}>
                <div className="clip">
                  <div className="clip-kicker">
                    <span>{p.nome}</span>
                    <span>0{i + 1}</span>
                  </div>
                  <p className="clip-q">{p.q}</p>
                  <ul>
                    {p.checks.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sheet sheet-paper" aria-labelledby="indice-title">
        <div className="container indice">
          <Reveal>
            <span className="sheet-label">L&apos;indice · formato di esempio</span>
            <h2 id="indice-title" className="h2">
              Chi consiglia l&apos;AI, <em className="accent-text">nella tua città</em>
            </h2>
            <p className="muted">
              Pubblichiamo indici locali solo con misurazioni vere, datate e con il metodo in vista. Questo è il formato, con
              nomi e numeri inventati.
            </p>
            <ul className="indice-meta">
              <li>
                <span>Domanda</span>
                <strong>«Qual è una buona pizzeria a Bergamo?»</strong>
              </li>
              <li>
                <span>Assistenti AI</span>
                <strong>4</strong>
              </li>
              <li>
                <span>Ripetizioni per AI</span>
                <strong>3</strong>
              </li>
              <li>
                <span>Dati</span>
                <strong>fittizi · esempio</strong>
              </li>
            </ul>
            <Link href="/demo" className="btn btn-primary">
              Controlla la tua attività <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <div className="clip" role="figure" aria-label="Classifica di esempio con nomi fittizi">
              <div className="clip-kicker">
                <span>Le pizzerie di Bergamo più consigliate dall&apos;AI</span>
                <span>Esempio</span>
              </div>
              <ol className="classifica">
                {classifica.map((c, i) => (
                  <li key={c.nome}>
                    <span className="pos">{i + 1}</span>
                    <span className="nome">{i === 1 ? <span className="hl">{c.nome}</span> : c.nome}</span>
                    <span className="conta">citata {c.conta}</span>
                  </li>
                ))}
                <li className="tu">
                  <span className="pos">?</span>
                  <span className="nome">
                    <Link href="/demo">E la tua attività? Scoprilo in un minuto →</Link>
                  </span>
                  <span />
                </li>
              </ol>
              <p className="clip-foot">Metodo: stessa domanda, 4 assistenti, 3 ripetizioni ciascuno, ricerca web attiva. Nomi fittizi.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="come-funziona" className="sheet" aria-labelledby="come-funziona-title">
        <div className="container">
          <SheetHead label="Come funziona" id="come-funziona-title" title={steps.title} intro={steps.intro} />
          <Reveal>
            <ol className="passi">
              {steps.items.map((s, i) => (
                <li key={s.title}>
                  <span className="n">{i + 1}</span>
                  <div>
                    <h3 className="h3">{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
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

      <section className="sheet sheet-paper" aria-labelledby="promessa-title">
        <div className="container promessa">
          <Reveal>
            <span className="sheet-label">Il metodo</span>
            <h2 id="promessa-title" className="promessa-big">
              Non ti promettiamo il primo posto. <em>Ti facciamo vedere dove sei, e come salire.</em>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <ul className="metodo">
              <li>
                <strong>API ufficiali.</strong> Interroghiamo gli assistenti con la ricerca web attiva, come fa un cliente.
              </li>
              <li>
                <strong>Più ripetizioni.</strong> Le risposte cambiano: ripetiamo le domande e misuriamo la tendenza.
              </li>
              <li>
                <strong>Fonti in vista.</strong> Ti mostriamo da quali siti pesca l&apos;AI, perché è lì che si lavora.
              </li>
              <li>
                <strong>Nessuna garanzia di posizione.</strong> Diffida di chi la promette: nessuno controlla le risposte delle AI.
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="sheet" aria-labelledby="dati-title" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal>
            <span className="sheet-label" id="dati-title">
              Perché adesso · dati di terzi
            </span>
            <div className="dati">
              {dati.map((d) => (
                <div key={d.v}>
                  <strong>{d.v}</strong>
                  <p>{d.t}</p>
                  <a href={d.url} target="_blank" rel="noopener noreferrer">
                    Fonte: {d.fonte}
                  </a>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section id="prezzi" className="sheet" aria-labelledby="prezzi-title">
        <div className="container">
          <SheetHead label="Prezzi" id="prezzi-title" title={pricing.title} intro={pricing.intro} />
          <Pricing />
          <PricingNote />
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
                Non trovi la risposta? <Link href="/contatti">Scrivici</Link>: rispondiamo noi, non un bot.
              </>
            }
          />
          <Faq items={site.faq} />
        </div>
      </section>

      <section className="sheet" aria-labelledby="guide-title">
        <div className="container">
          <SheetHead label="Guide" id="guide-title" title="Da leggere prima di spendere un euro" intro="Risposte chiare, aggiornate e con le fonti." />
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

      <section className="section cta-section cta-final" aria-labelledby="cta-title">
        <div className="container narrow">
          <Reveal>
            <p className="clip-q" style={{ color: "var(--fg)" }}>
              E tu, ci sei?
            </p>
            <h2 id="cta-title" className="h2">
              {site.finalCta.title}
            </h2>
            <p className="lead center">{site.finalCta.text}</p>
            <div className="hero-ctas">
              <Link href="/demo" className="btn btn-primary btn-lg">
                {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/contatti" className="btn btn-ghost btn-lg">
                Sei un&apos;azienda B2B? Parla con noi
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <JsonLd data={softwareSchema()} />
      <JsonLd data={faqSchema(site.faq)} />
    </>
  );
}
