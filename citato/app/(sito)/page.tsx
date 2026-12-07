import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { AnswerDemo } from "@/components/ed/AnswerDemo";
import { Circle } from "@/components/ed/Circle";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Plans } from "@/components/Plans";
import { guides } from "@/lib/guides";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

/** Domande d'esempio che i clienti fanno agli assistenti AI (scritte da noi, non raccolte da utenti). */
const domandeA = [
  "Un buon dentista a Padova che lavora il sabato?",
  "Dove mangio sushi a Bergamo stasera?",
  "Il miglior gestionale per un'officina?",
  "Una fisioterapista sportiva vicino a me?",
  "Agriturismo per un matrimonio in collina?",
];
const domandeB = [
  "Fornitori di imballaggi su misura in Lombardia?",
  "Una crema solare per pelle sensibile sotto i 20 €?",
  "Corso di inglese per bambini a Curno?",
  "Traduzioni tecniche giurate in tedesco?",
  "Olio extravergine pugliese da regalare?",
];

const profili = [
  {
    nome: "Attività locale",
    q: "Dove mangio un buon sushi a Bergamo?",
    checks: ["Scheda Google completa e coerente", "Recensioni recenti, con risposta", "Guide e portali della città"],
  },
  {
    nome: "Brand ed e-commerce",
    q: "Una crema solare per pelle sensibile sotto i 20 €?",
    checks: ["Schede prodotto con dati e recensioni", "Articoli «i migliori…» e marketplace", "Video che rispondono alle domande"],
  },
  {
    nome: "Azienda B2B",
    q: "Fornitori affidabili di imballaggi in Lombardia?",
    checks: ["Pagine per categoria e città servite", "Directory e associazioni di settore", "Guide tecniche citabili, con dati"],
  },
];

/** Indice di esempio: nomi e conteggi fittizi, dichiarati come tali. */
const classifica = [
  { nome: "Pizzeria Esempio Uno", conta: "citata 11 su 12" },
  { nome: "Forno Esempio Due", conta: "citata 8 su 12", tu: true },
  { nome: "Pizzeria Esempio Tre", conta: "citata 6 su 12" },
  { nome: "Trattoria Esempio Quattro", conta: "citata 4 su 12" },
];

const metodo = [
  { t: "API ufficiali", d: "Interroghiamo gli assistenti con la ricerca web attiva, come fa un cliente." },
  { t: "Ogni mese", d: "Le risposte cambiano: rifacciamo le stesse domande ogni mese e misuriamo la tendenza." },
  { t: "Fonti in vista", d: "Ti mostriamo da quali siti pesca l'AI, perché è lì che si lavora." },
  { t: "Nessuna garanzia", d: "Diffida di chi promette posizioni: nessuno controlla le risposte delle AI." },
];

const fatti = [
  {
    value: "43%",
    text: "delle ricerche Google con una risposta AI finisce senza clic, contro il 34% di quelle senza.",
    source: { label: "Semrush, riportato da HubSpot", url: "https://blog.hubspot.com/marketing/seo-ai-trends" },
  },
  {
    value: "82-84%",
    text: "delle citazioni dei modelli linguistici arriva da fonti esterne al brand.",
    source: { label: "Muck Rack, riportato da Agenda Digitale", url: "https://www.agendadigitale.eu/?p=287379" },
  },
  {
    value: "40-60%",
    text: "di variazione mensile delle citazioni sulle piattaforme AI.",
    source: { label: "Profound, riportato da Trustmary", url: "https://trustmary.com/blog/best-ai-search-visibility-tools/" },
  },
];

/** Le quattro scene di "Come funziona": un controllo d'esempio con nomi fittizi. */
function Panels() {
  const { items } = site.steps;
  const copy = (i: number) => (
    <div className="ed-step-copy">
      <span className="ed-mono">Passo {String(i + 1).padStart(2, "0")}</span>
      <h3>{items[i].title}</h3>
      <p>{items[i].text}</p>
    </div>
  );
  return (
    <div className="ed-stage">
      <div className="ed-panel">
        {copy(0)}
        <div className="ed-panel-top ed-mono">
          <span>La tua attività</span>
          <span>1 di 4</span>
        </div>
        <p className="ed-panel-big">
          Pizzeria Esempio, <em>Bergamo</em>
        </p>
        <ul className="ed-kv">
          <li>
            <span>Sito</span>
            <span>pizzeriaesempio.it</span>
          </li>
          <li>
            <span>Settore</span>
            <span>Ristorazione · pizzeria</span>
          </li>
          <li>
            <span>Profilo</span>
            <span className="tag is-red">Attività locale</span>
          </li>
          <li>
            <span>Domande suggerite</span>
            <span>15</span>
          </li>
        </ul>
        <p className="ed-panel-foot ed-mono">Esempio · dati fittizi</p>
      </div>
      <div className="ed-panel">
        {copy(1)}
        <div className="ed-panel-top ed-mono">
          <span>Domanda 3 di 15</span>
          <span>2 di 4</span>
        </div>
        <p className="ed-panel-big">«Una buona pizzeria a Bergamo per una cena con amici?»</p>
        <ul className="ed-kv">
          {["ChatGPT", "Claude", "Gemini", "Perplexity"].map((b) => (
            <li key={b}>
              <span>{b}</span>
              <span className="tag">ricerca web</span>
            </li>
          ))}
        </ul>
        <p className="ed-panel-foot ed-mono">Stesse domande ogni mese: così vedi la tendenza</p>
      </div>
      <div className="ed-panel">
        {copy(2)}
        <div className="ed-panel-top ed-mono">
          <span>Chi viene consigliato</span>
          <span>3 di 4</span>
        </div>
        <ul className="ed-kv">
          <li>
            <span>1. Pizzeria Esempio Uno</span>
            <span className="ed-mono">11 su 12</span>
          </li>
          <li>
            <span style={{ color: "var(--ink)", fontWeight: 600 }}>
              2.{" "}
              <span className="ed-circled">
                La tua pizzeria
                <Circle draw />
              </span>
            </span>
            <span className="ed-mono">8 su 12</span>
          </li>
          <li>
            <span>3. Pizzeria Esempio Tre</span>
            <span className="ed-mono">6 su 12</span>
          </li>
          <li>
            <span>Fonti più citate</span>
            <span>Maps · TripAdvisor · stampa locale</span>
          </li>
        </ul>
        <p className="ed-panel-foot ed-mono">Esempio · nomi fittizi</p>
      </div>
      <div className="ed-panel">
        {copy(3)}
        <div className="ed-panel-top ed-mono">
          <span>Piano d&apos;azione · questa settimana</span>
          <span>4 di 4</span>
        </div>
        <ul className="ed-kv">
          {[
            ["Rispondi alle 6 recensioni senza risposta", true],
            ["Aggiungi gli orari del sabato alla scheda", true],
            ["Incolla nel sito i dati strutturati pronti", false],
            ["Proponi un articolo alla guida della città", false],
          ].map(([t, d]) => (
            <li key={t as string}>
              <span style={{ color: "var(--ink)" }}>
                <span className={`check ${d ? "is-done" : ""}`} aria-hidden="true">
                  {d ? "✓" : ""}
                </span>
                {t}
              </span>
            </li>
          ))}
        </ul>
        <p className="ed-panel-foot ed-mono">Testi e codice pronti da copiare</p>
      </div>
    </div>
  );
}

export default function Home() {
  const { hero, steps, pricing } = site;

  return (
    <>
      <section className="ed-hero" aria-labelledby="titolo">
        <div className="ed-wrap">
          <div className="ed-masthead ed-mono">
            <span>{hero.eyebrow}</span>
            <span>Visibilità nelle risposte delle AI</span>
            <span>In italiano · dal 2026</span>
          </div>
          <h1 id="titolo" className="ed-h1 ed-pre">
            <span className="ed-mask ed-line-mask" style={{ display: "block" }}>
              <span style={{ display: "block" }}>{hero.title}</span>
            </span>
            <span className="ed-mask ed-line-mask" style={{ display: "block" }}>
              <span style={{ display: "block" }}>
                Fai in modo che risponda <em className="ed-circled">con il tuo nome.<Circle draw /></em>
              </span>
            </span>
          </h1>

          <div className="ed-hero-grid">
            <div>
              <p className="ed-lead ed-pre" data-ed-fade="">
                Facciamo a <strong>ChatGPT, Claude, Gemini e Perplexity</strong> le domande dei tuoi clienti. Ti diciamo se ti nominano,
                da quali fonti pescano e cosa fare ogni mese per comparire di più.
              </p>
              <div className="sv-actions ed-actions ed-pre" data-ed-fade="">
                <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg">
                  {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/contatti" className="sv-btn sv-btn--light sv-btn--lg">
                  {hero.secondaryCta}
                </Link>
              </div>
              <ul className="ed-proof ed-pre" data-ed-fade="">
                {hero.proof.map((p, i) => (
                  <li key={p}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
            <AnswerDemo />
          </div>
        </div>
      </section>

      <section className="ed-band" aria-labelledby="domande-title">
        <div className="ed-wrap">
          <div className="ed-band-head ed-mono">
            <span id="domande-title">Cosa chiedono i clienti</span>
            <p>Ogni giorno qualcuno chiede a un assistente AI un consiglio nel tuo settore. Ogni risposta è una vetrina: o ci sei, o c&apos;è un altro.</p>
          </div>
        </div>
        <div aria-hidden="true">
          <div className="ed-row" data-ed-row="left">
            {[...domandeA, ...domandeA].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="ed-row ed-row--b" data-ed-row="right">
            {[...domandeB, ...domandeB].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
        </div>
        <ul className="sr-only">
          {[...domandeA, ...domandeB].map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      <section className="ed-section" aria-labelledby="dati-title">
        <div className="ed-wrap">
          <div className="ed-head">
            <p className="ed-mono">
              <span>Perché adesso</span>
              <span>Dati di terzi, con la fonte</span>
            </p>
            <h2 id="dati-title" className="ed-h2" data-ed-split="">
              La ricerca sta cambiando <em>sotto i tuoi piedi</em>
            </h2>
          </div>
          <div className="ed-facts" role="list">
            {fatti.map((f, i) => (
              <div key={f.value} className="ed-fact" role="listitem" data-ed-in={i}>
                <strong data-ed-count="">{f.value}</strong>
                <p>{f.text}</p>
                <a href={f.source.url} target="_blank" rel="noopener noreferrer">
                  [{i + 1}] {f.source.label}
                </a>
              </div>
            ))}
          </div>
          <p className="ed-statement" data-ed-words="" style={{ marginTop: "clamp(96px, 12vw, 176px)" }}>
            Sempre più persone chiedono direttamente all&apos;AI. Se l&apos;AI non conosce la tua attività, o pesca da fonti che parlano dei
            concorrenti, <em>per quei clienti non esisti.</em>
          </p>
        </div>
      </section>

      <section id="come-funziona" className="ed-steps" aria-labelledby="come-funziona-title">
        <div className="ed-wrap">
          <div className="ed-head" style={{ marginBottom: 0 }}>
            <p className="ed-mono">
              <span>Come funziona</span>
              <span>Quattro passi, un minuto per il primo</span>
            </p>
            <h2 id="come-funziona-title" className="ed-h2" data-ed-split="">
              {steps.title}
            </h2>
            <p>{steps.intro}</p>
          </div>
          <div className="ed-steps-track">
            <div className="ed-steps-sticky">
              <div className="ed-steps-col">
              <span className="ed-steps-bar" aria-hidden="true" />
              <ol className="ed-steps-list">
                {steps.items.map((s, i) => (
                  <li key={s.title}>
                    <span className="n ed-mono">Passo {String(i + 1).padStart(2, "0")}</span>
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

      <section className="ed-section" aria-labelledby="per-chi">
        <div className="ed-wrap">
          <div className="ed-head">
            <p className="ed-mono">
              <span>Per chi</span>
              <span>Tre profili, fonti diverse</span>
            </p>
            <h2 id="per-chi" className="ed-h2" data-ed-split="">
              Le AI non pescano dalle stesse fonti <em>per tutti</em>
            </h2>
            <p>
              Per una pizzeria contano recensioni e mappe, per un brand marketplace e video, per un&apos;azienda B2B directory e guide tecniche.
              Cambiamo domande e azioni in base a chi sei.
            </p>
          </div>
          <div className="ed-cols">
            {profili.map((p, i) => (
              <article key={p.nome} className="ed-col" data-ed-in={i}>
                <h3 className="ed-mono" style={{ margin: 0, fontWeight: 500 }}>
                  {p.nome}
                </h3>
                <blockquote>{p.q}</blockquote>
                <ul>
                  {p.checks.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ed-section ed-index" aria-labelledby="indice-title">
        <div className="ed-wrap ed-index-grid">
          <div>
            <p className="ed-mono" style={{ color: "var(--ink-2)", margin: "0 0 20px" }}>
              L&apos;indice · formato di esempio
            </p>
            <h2 id="indice-title" className="ed-h2" data-ed-split="">
              Chi consiglia l&apos;AI, <em>nella tua città</em>
            </h2>
            <p className="ed-lead" style={{ marginTop: 28 }}>
              Pubblichiamo indici locali solo con misurazioni vere, datate e con il metodo in vista. Questo è il formato, con nomi e numeri
              inventati.
            </p>
            <dl className="ed-meta">
              <div>
                <dt>Domanda</dt>
                <dd>«Qual è una buona pizzeria a Bergamo?»</dd>
              </div>
              <div>
                <dt>Assistenti AI</dt>
                <dd>4</dd>
              </div>
              <div>
                <dt>Ripetizioni per AI</dt>
                <dd>3</dd>
              </div>
              <div>
                <dt>Dati</dt>
                <dd>fittizi · esempio</dd>
              </div>
            </dl>
            <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg">
              Controlla la tua attività <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <figure className="ed-paper" aria-label="Classifica di esempio con nomi fittizi" data-ed-depth="" style={{ margin: 0 }}>
            <figcaption className="ed-mono">
              <span>Le pizzerie di Bergamo più consigliate dall&apos;AI</span>
              <span>Esempio</span>
            </figcaption>
            <ol>
              {classifica.map((c, i) => (
                <li key={c.nome} className={c.tu ? "tu" : ""}>
                  <span className="pos">{i + 1}</span>
                  <span className="nome">
                    {c.tu ? (
                      <span className="ed-circled">
                        {c.nome}
                        <Circle draw />
                      </span>
                    ) : (
                      c.nome
                    )}
                  </span>
                  <span className="conta">{c.conta}</span>
                </li>
              ))}
              <li className="ask">
                <span className="pos">?</span>
                <span>
                  <Link href="/demo">E la tua attività? Scoprilo in un minuto →</Link>
                </span>
              </li>
            </ol>
            <p className="ed-paper-foot">Metodo: stessa domanda, 4 assistenti, 3 ripetizioni ciascuno, ricerca web attiva. Nomi fittizi.</p>
          </figure>
        </div>
      </section>

      <section className="ed-section" aria-labelledby="promessa-title">
        <div className="ed-wrap">
          <p className="ed-mono" style={{ color: "var(--ink-2)", margin: "0 0 24px" }}>
            Il metodo
          </p>
          <h2 id="promessa-title" className="ed-statement" data-ed-words="" style={{ maxWidth: "20ch" }}>
            Non ti promettiamo il primo posto. <em>Ti facciamo vedere dove sei, e come salire.</em>
          </h2>
          <ul className="ed-method">
            {metodo.map((m, i) => (
              <li key={m.t} data-ed-in={i}>
                <span className="ed-mono">§ {i + 1}</span>
                <h3>{m.t}</h3>
                <p>{m.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="prezzi" className="ed-section" style={{ paddingTop: 0 }} aria-labelledby="prezzi-title">
        <div className="ed-wrap">
          <div className="ed-head">
            <p className="ed-mono">
              <span>Prezzi</span>
              <span>IVA esclusa · disdici quando vuoi</span>
            </p>
            <h2 id="prezzi-title" className="ed-h2" data-ed-split="">
              {pricing.title}
            </h2>
            <p>{pricing.intro}</p>
          </div>
          <Plans />
          <p className="sv-small sv-plans-note">{pricing.note}</p>
        </div>
      </section>

      <section id="faq" className="ed-section" style={{ paddingTop: 0 }} aria-labelledby="faq-title">
        <div className="ed-wrap sv-faq-grid">
          <div>
            <p className="ed-mono" style={{ color: "var(--ink-2)", margin: "0 0 20px" }}>
              Domande
            </p>
            <h2 id="faq-title" className="ed-h2" data-ed-split="">
              Domande <em>frequenti</em>
            </h2>
            <p className="ed-lead" style={{ marginTop: 24 }}>
              Non trovi la risposta? <Link href="/contatti">Scrivici</Link>: rispondiamo noi, non un bot.
            </p>
          </div>
          <Faq items={site.faq} />
        </div>
      </section>

      <section className="ed-section" style={{ paddingTop: 0 }} aria-labelledby="guide-title">
        <div className="ed-wrap">
          <div className="ed-head">
            <p className="ed-mono">
              <span>Guide</span>
              <span>Con le fonti</span>
            </p>
            <h2 id="guide-title" className="ed-h2" data-ed-split="">
              Da leggere prima di spendere <em>un euro</em>
            </h2>
            <p>Risposte chiare, aggiornate e con le fonti.</p>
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

      <section className="ed-close" aria-labelledby="cta-title">
        <div className="ed-wrap">
          <p className="ed-mono">E tu, ci sei?</p>
          <h2 id="cta-title">
            Scopri cosa dice l&apos;AI di te.{" "}
            <em className="ed-circled">
              Poi decidi.
              <Circle draw />
            </em>
          </h2>
          <div className="ed-close-foot">
            <p>{site.finalCta.text}</p>
            <div className="sv-actions ed-actions">
              <Link href="/demo" className="sv-btn sv-btn--white sv-btn--lg">
                {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/contatti" className="sv-btn sv-btn--line sv-btn--lg">
                Sei un&apos;azienda B2B? Parla con noi
              </Link>
            </div>
          </div>
        </div>
      </section>

      <JsonLd data={softwareSchema()} />
      <JsonLd data={faqSchema(site.faq)} />
    </>
  );
}
