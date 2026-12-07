import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Plans } from "@/components/Plans";
import { Reveal } from "@/components/Reveal";
import { Facts, Head, Rail, Stack, type StackItem, type TileData } from "@/components/Sv";
import { guides } from "@/lib/guides";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

const profili = [
  {
    nome: "Attività locale",
    q: "Dove mangio un buon sushi a Bergamo?",
    checks: ["Scheda Google completa e coerente", "Recensioni recenti, con risposta", "Guide e portali della città"],
    tone: "t2",
  },
  {
    nome: "Brand ed e-commerce",
    q: "Una crema solare per pelle sensibile sotto i 20 €?",
    checks: ["Schede prodotto con dati e recensioni", "Articoli \"i migliori…\" e marketplace", "Video che rispondono alle domande"],
    tone: "gray",
  },
  {
    nome: "Azienda B2B",
    q: "Fornitori affidabili di imballaggi in Lombardia?",
    checks: ["Pagine per categoria e città servite", "Directory e associazioni di settore", "Guide tecniche citabili, con dati"],
    tone: "ink",
  },
] as const;

/** Indice di esempio: nomi e conteggi fittizi, dichiarati come tali. */
const classifica = [
  { nome: "Pizzeria Esempio Uno", conta: "11 su 12" },
  { nome: "Forno Esempio Due", conta: "8 su 12" },
  { nome: "Pizzeria Esempio Tre", conta: "6 su 12" },
  { nome: "Trattoria Esempio Quattro", conta: "4 su 12" },
];

const metodo = [
  { t: "API ufficiali", d: "Interroghiamo gli assistenti con la ricerca web attiva, come fa un cliente." },
  { t: "Più ripetizioni", d: "Le risposte cambiano: ripetiamo le domande e misuriamo la tendenza." },
  { t: "Fonti in vista", d: "Ti mostriamo da quali siti pesca l'AI, perché è lì che si lavora." },
  { t: "Nessuna garanzia di posizione", d: "Diffida di chi la promette: nessuno controlla le risposte delle AI." },
];

/** Un controllo d'esempio (nomi fittizi) che attraversa la pagina. */
const tiles: TileData[] = [
  {
    tone: "t1",
    label: "Domanda",
    title: "Le domande vere dei tuoi clienti",
    body: <p style={{ fontSize: "1rem", fontWeight: 560, letterSpacing: "-0.02em" }}>“Una buona pizzeria a Bergamo per una cena con amici?”</p>,
  },
  {
    tone: "ink",
    label: "Risposta dell'AI",
    title: "Cosa risponde l'assistente",
    body: (
      <>
        <div className="sv-mini-row"><span>1. Pizzeria Esempio Uno</span></div>
        <div className="sv-mini-row"><span><span className="sv-tag sv-tag--accent">2. La tua pizzeria</span></span></div>
        <div className="sv-mini-row"><span>3. Pizzeria Esempio Tre</span></div>
      </>
    ),
  },
  {
    tone: "t2",
    label: "Assistenti",
    title: "Quattro AI, misurate a parte",
    body: (
      <>
        <div className="sv-mini-row"><span>ChatGPT</span><span className="sv-tag sv-tag--ok">ti nomina</span></div>
        <div className="sv-mini-row"><span>Claude</span><span className="sv-tag sv-tag--ok">ti nomina</span></div>
        <div className="sv-mini-row"><span>Gemini</span><span className="sv-tag">no</span></div>
        <div className="sv-mini-row"><span>Perplexity</span><span className="sv-tag">no</span></div>
      </>
    ),
  },
  {
    tone: "t4",
    label: "Fonti",
    title: "Da dove pescano le risposte",
    body: (
      <>
        <div className="sv-mini-row"><span>Google Maps</span><span className="sv-mini-muted">recensioni</span></div>
        <div className="sv-mini-row"><span>TripAdvisor</span><span className="sv-mini-muted">classifiche</span></div>
        <div className="sv-mini-row"><span>Giornale locale</span><span className="sv-mini-muted">articoli</span></div>
      </>
    ),
  },
  {
    tone: "t3",
    label: "Azioni",
    title: "Cosa fare lunedì mattina",
    body: (
      <>
        <div className="sv-mini-row"><span>Rispondi alle recensioni recenti</span><Check size={16} aria-hidden="true" /></div>
        <div className="sv-mini-row"><span>Aggiungi gli orari alla scheda</span></div>
        <div className="sv-mini-row"><span>Incolla i dati strutturati</span></div>
      </>
    ),
  },
  {
    tone: "t1",
    label: "Punteggio",
    title: "Un numero da 0 a 100, ogni mese",
    body: (
      <>
        <p style={{ fontSize: "2.5rem", fontWeight: 650, letterSpacing: "-0.06em", lineHeight: 1 }}>72</p>
        <p className="sv-mini-muted" style={{ marginTop: 6 }}>visibilità AI · report d&apos;esempio</p>
      </>
    ),
  },
];

const visuals = [
  <div key="v1" className="sv-mini">
    <div className="sv-mini-row"><span className="sv-mini-muted">Attività</span><span>Pizzeria Esempio</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Città</span><span>Bergamo</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Profilo</span><span className="sv-tag sv-tag--accent">attività locale</span></div>
  </div>,
  <div key="v2" className="sv-mini">
    <p style={{ fontWeight: 600, marginBottom: 10 }}>“Una buona pizzeria a Bergamo?”</p>
    <div className="sv-mini-row"><span>ChatGPT · ricerca web</span><span className="sv-mini-muted">3 ripetizioni</span></div>
    <div className="sv-mini-row"><span>Claude · ricerca web</span><span className="sv-mini-muted">3 ripetizioni</span></div>
    <div className="sv-mini-row"><span>Gemini · ricerca web</span><span className="sv-mini-muted">3 ripetizioni</span></div>
    <div className="sv-mini-row"><span>Perplexity</span><span className="sv-mini-muted">3 ripetizioni</span></div>
  </div>,
  <div key="v3" className="sv-mini">
    <div className="sv-mini-row"><span>Pizzeria Esempio Uno</span><span className="sv-mini-muted">11 su 12</span></div>
    <div className="sv-mini-row"><span className="sv-tag sv-tag--accent">La tua pizzeria</span><span className="sv-mini-muted">8 su 12</span></div>
    <div className="sv-mini-row"><span>Pizzeria Esempio Tre</span><span className="sv-mini-muted">6 su 12</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Fonti</span><span>Maps · TripAdvisor · stampa</span></div>
  </div>,
  <div key="v4" className="sv-mini">
    <div className="sv-mini-row"><span style={{ fontWeight: 600 }}>Questa settimana</span><span className="sv-tag">3 azioni</span></div>
    <div className="sv-mini-row"><span>Richiesta di recensione da mandare</span><span className="sv-tag sv-tag--ok">pronta</span></div>
    <div className="sv-mini-row"><span>FAQ per il sito</span><span className="sv-tag sv-tag--ok">pronta</span></div>
    <div className="sv-mini-row"><span>Dati strutturati JSON-LD</span><span className="sv-tag sv-tag--ok">pronti</span></div>
  </div>,
];

export default function Home() {
  const { hero, steps, pricing } = site;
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
          <Reveal>
            <p className="sv-kicker">{hero.eyebrow}</p>
          </Reveal>
          <Reveal delay={60}>
            <h1 id="titolo" className="sv-h1" style={{ maxWidth: "15ch" }}>
              {hero.title} <span className="sv-dim">{hero.titleAccent}</span>
            </h1>
          </Reveal>
          <Reveal delay={120}>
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
          </Reveal>
        </div>
        <Rail tiles={tiles} label="Un controllo d'esempio, dalla domanda del cliente alle azioni" note="Esempi con nomi e dati fittizi." />
      </section>

      <section className="sv-section" aria-labelledby="dati-title">
        <div className="sv-wrap">
          <Reveal>
            <p id="dati-title" className="sv-label" style={{ marginBottom: 32 }}>
              Perché adesso · dati di terzi
            </p>
          </Reveal>
          <Facts
            label="Dati di terzi sulla ricerca con l'AI"
            items={[
              {
                value: "43%",
                text: "Delle ricerche Google con una risposta AI finisce senza clic, contro il 34% di quelle senza.",
                source: { label: "Semrush, riportato da HubSpot", url: "https://blog.hubspot.com/marketing/seo-ai-trends" },
              },
              {
                value: "82-84%",
                text: "Delle citazioni dei modelli linguistici arriva da fonti esterne al brand.",
                source: { label: "Muck Rack, riportato da Agenda Digitale", url: "https://www.agendadigitale.eu/?p=287379" },
              },
              {
                value: "40-60%",
                text: "Di variazione mensile delle citazioni sulle piattaforme AI.",
                source: { label: "Profound, riportato da Trustmary", url: "https://trustmary.com/blog/best-ai-search-visibility-tools/" },
              },
            ]}
          />
        </div>
      </section>

      <section className="sv-section--tight" aria-label="Il problema">
        <div className="sv-wrap">
          <Reveal>
            <p className="sv-statement">
              Sempre più persone chiedono direttamente all&apos;AI.{" "}
              <span className="sv-dim">
                Se l&apos;AI non conosce la tua attività, o pesca da fonti che parlano dei concorrenti, per quei clienti non esisti.
              </span>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="sv-section" aria-labelledby="per-chi">
        <div className="sv-wrap">
          <Head
            id="per-chi"
            label="Per chi"
            title="Le AI non pescano dalle stesse fonti per tutti"
            intro="Per una pizzeria contano recensioni e mappe, per un brand marketplace e video, per un'azienda B2B directory e guide tecniche. Cambiamo domande e azioni in base a chi sei."
          />
          <div className="sv-trio">
            {profili.map((p, i) => (
              <Reveal key={p.nome} delay={i * 80}>
                <div className="sv-big-tile" data-tone={p.tone} style={{ height: "100%" }}>
                  <p className="sv-label" style={{ color: "inherit", opacity: 0.8 }}>
                    {p.nome}
                  </p>
                  <p className="sv-quote">“{p.q}”</p>
                  <ul className="sv-ticks">
                    {p.checks.map((c) => (
                      <li key={c}>
                        <Check size={16} aria-hidden="true" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sv-section sv-section--gray" aria-labelledby="indice-title">
        <div className="sv-wrap sv-split">
          <Reveal>
            <p className="sv-label" style={{ marginBottom: 16 }}>
              L&apos;indice · formato di esempio
            </p>
            <h2 id="indice-title" className="sv-h2">
              Chi consiglia l&apos;AI, <span className="sv-dim">nella tua città</span>
            </h2>
            <p className="sv-lead" style={{ marginTop: 24 }}>
              Pubblichiamo indici locali solo con misurazioni vere, datate e con il metodo in vista. Questo è il formato, con nomi e
              numeri inventati.
            </p>
            <dl className="sv-meta">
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
            <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg" style={{ marginTop: 32 }}>
              Controlla la tua attività <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <figure className="sv-board" aria-label="Classifica di esempio con nomi fittizi">
              <figcaption>
                <span>Le pizzerie di Bergamo più consigliate dall&apos;AI</span>
                <span className="sv-tag">Esempio</span>
              </figcaption>
              <ol>
                {classifica.map((c, i) => (
                  <li key={c.nome} className={i === 1 ? "is-you" : ""}>
                    <span className="sv-board-pos">{i + 1}</span>
                    <span className="sv-board-name">{c.nome}</span>
                    <span className="sv-board-count">citata {c.conta}</span>
                  </li>
                ))}
                <li>
                  <span className="sv-board-pos">?</span>
                  <span className="sv-board-name">
                    <Link href="/demo">E la tua attività? Scoprilo in un minuto →</Link>
                  </span>
                  <span />
                </li>
              </ol>
              <p className="sv-board-foot">Metodo: stessa domanda, 4 assistenti, 3 ripetizioni ciascuno, ricerca web attiva. Nomi fittizi.</p>
            </figure>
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

      <section className="sv-section" style={{ paddingTop: 0 }} aria-labelledby="promessa-title">
        <div className="sv-wrap">
          <Reveal>
            <p className="sv-label" style={{ marginBottom: 24 }}>
              Il metodo
            </p>
            <h2 id="promessa-title" className="sv-statement" style={{ maxWidth: "22ch" }}>
              Non ti promettiamo il primo posto. <span className="sv-dim">Ti facciamo vedere dove sei, e come salire.</span>
            </h2>
          </Reveal>
          <ul className="sv-grid sv-grid--4" style={{ marginTop: 64 }}>
            {metodo.map((m, i) => (
              <li key={m.t}>
                <Reveal delay={i * 70}>
                  <h3 className="sv-h4">{m.t}</h3>
                  <p>{m.d}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="prezzi" className="sv-section sv-section--gray" aria-labelledby="prezzi-title">
        <div className="sv-wrap">
          <Head id="prezzi-title" label="Prezzi" title={pricing.title} intro={pricing.intro} />
          <Plans />
          <p className="sv-small sv-plans-note">{pricing.note}</p>
        </div>
      </section>

      <section id="faq" className="sv-section" aria-labelledby="faq-title">
        <div className="sv-wrap sv-faq-grid">
          <Reveal>
            <p className="sv-label" style={{ marginBottom: 16 }}>Domande</p>
            <h2 id="faq-title" className="sv-h2">
              Domande frequenti
            </h2>
            <p className="sv-lead">
              Non trovi la risposta? <Link href="/contatti">Scrivici</Link>: rispondiamo noi, non un bot.
            </p>
          </Reveal>
          <Faq items={site.faq} />
        </div>
      </section>

      <section className="sv-section" style={{ paddingTop: 0 }} aria-labelledby="guide-title">
        <div className="sv-wrap">
          <Head id="guide-title" label="Guide" title="Da leggere prima di spendere un euro" intro="Risposte chiare, aggiornate e con le fonti." />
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
            <div className="sv-cta sv-cta--solo">
              <div>
                <p className="sv-label" style={{ color: "var(--sv-on-ink-muted)", marginBottom: 20 }}>
                  E tu, ci sei?
                </p>
                <h2 id="cta-title" className="sv-h2" style={{ maxWidth: "16ch" }}>
                  {site.finalCta.title}
                </h2>
                <p className="sv-lead">{site.finalCta.text}</p>
                <div className="sv-actions">
                  <Link href="/demo" className="sv-btn sv-btn--white sv-btn--lg">
                    {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <Link href="/contatti" className="sv-btn sv-btn--line sv-btn--lg">
                    Sei un&apos;azienda B2B? Parla con noi
                  </Link>
                </div>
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
