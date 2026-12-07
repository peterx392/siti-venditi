import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { OrderBench } from "@/components/ed/OrderBench";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { Plans } from "@/components/Plans";
import { RoiCalculator } from "@/components/product/RoiCalculator";
import { appConfig } from "@/lib/app-config";
import { guides } from "@/lib/guides";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

/** Frammenti d'ordine d'esempio, nei formati in cui arrivano davvero (testi e nomi fittizi). */
const fragsA = [
  { kind: "email", k: ["Email", "08:02"], t: "Ci servono 120 rotoli del solito nastro e 200 scatole 60×40×40. Entro venerdì." },
  { kind: "pdf", k: ["PDF · ODA 2026/1187", "p. 1/1"], t: "Film 23µ h500 ....... 2 CT\nGuanti nitrile L ... 10 CF" },
  { kind: "foto", k: ["Foto dal banco", "foto_banco.jpg"], t: "nastro trasp. 48 → 120\nscatole 60x40x40 → 200" },
  { kind: "wa", k: ["WhatsApp inoltrato", "07:48"], t: "Ciao, mi rimandi le solite 10 casse di guanti L? Grazie!" },
  { kind: "email", k: ["Email", "09:15"], t: "Come l'ultima volta, ma raddoppiate il film. Consegna in cantiere." },
];
const fragsB = [
  { kind: "row", k: ["Riga abbinata", "sicuro"], t: "NST-4850 · 120 RT" },
  { kind: "pdf", k: ["PDF · ordine 4471", "p. 2/2"], t: "Art. cliente 00-118 ... 6 PZ\nArt. cliente 00-204 ... 12 PZ" },
  { kind: "row", k: ["Riga abbinata", "sicuro"], t: "FLM-2350 · 2 CT" },
  { kind: "wa", k: ["WhatsApp inoltrato", "18:21"], t: "Domani passo io a ritirare: 3 scatole di viti da 6 e silicone bianco" },
  { kind: "row", k: ["Riga da verificare", "verifica"], t: "GNT-NIT-L · 10 CF" },
];

const pannelli = [
  {
    top: ["Casella ordini", "3 nuovi"],
    body: (
      <ul className="io-kv">
        <li>
          <span className="strong">Ordine sett. 50 · Officine Demo</span>
          <span className="io-state ok">ordine</span>
        </li>
        <li>
          <span className="strong">Conferma ODA 1187 · Edil Esempio</span>
          <span className="io-state ok">ordine</span>
        </li>
        <li>
          <span>Newsletter fiera di marzo</span>
          <span className="io-mono">ignorato</span>
        </li>
      </ul>
    ),
    foot: "Il filtro separa gli ordini dal resto",
  },
  {
    top: ["Estrazione", "riga 1 di 4"],
    body: (
      <>
        <p className="io-quote">“120 rotoli del solito nastro”</p>
        <ul className="io-kv">
          <li>
            <span>Cliente</span>
            <span className="strong">Officine Demo</span>
          </li>
          <li>
            <span>Quantità</span>
            <span className="io-num strong">120</span>
          </li>
          <li>
            <span>Unità</span>
            <span className="io-num strong">rotolo</span>
          </li>
          <li>
            <span>Consegna</span>
            <span className="strong">entro venerdì</span>
          </li>
        </ul>
      </>
    ),
    foot: "Anche da PDF scansionati e foto",
  },
  {
    top: ["Abbinamento al catalogo", "4 righe"],
    body: (
      <ul className="io-kv">
        {[
          ["NST-4850", true],
          ["FLM-2350", true],
          ["GNT-NIT-L", false],
          ["SCT-6040", true],
        ].map(([c, ok]) => (
          <li key={c as string}>
            <span className="io-num strong">{c}</span>
            <span className={`io-state ${ok ? "ok" : "check"}`}>{ok ? "sicuro" : "verifica"}</span>
          </li>
        ))}
      </ul>
    ),
    foot: "Storico del cliente e alias imparati dalle correzioni",
  },
  {
    top: ["Ordine cliente · Officine Demo", "4 righe"],
    body: (
      <ul className="io-kv">
        <li>
          <span>Visto dell&apos;operatore</span>
          <span className="strong">M.R. alle 08:14 ✓</span>
        </li>
        <li>
          <span>File per il gestionale</span>
          <span className="io-num strong">ordine_0412.xml</span>
        </li>
        <li>
          <span>Formato</span>
          <span className="io-state ok">pronto per Easyfatt</span>
        </li>
      </ul>
    ),
    foot: "Nessun ordine entra senza una persona",
  },
];

function Head({ n, label, aside, id, title, intro }: { n: string; label: string; aside?: string; id: string; title: React.ReactNode; intro?: string }) {
  return (
    <div className="io-head">
      <p className="io-head-meta io-mono">
        <span>{n}</span>
        <span>{label}</span>
        {aside ? <span>{aside}</span> : <span />}
      </p>
      <h2 id={id} className="io-h2" data-io-split="">
        {title}
      </h2>
      {intro ? <p>{intro}</p> : null}
    </div>
  );
}

export default function Home() {
  const { hero, steps, features, pricing, finalCta } = site;
  const start = appConfig.plans.find((p) => p.name === "Start");

  return (
    <>
      <section className="io-hero" aria-labelledby="titolo">
        <div className="io-wrap">
          <div className="io-docbar io-mono">
            <span>{hero.eyebrow}</span>
            <span>Email · PDF · Foto · WhatsApp</span>
            <span>Conferma umana sempre</span>
          </div>
          <h1 id="titolo" className="io-h1 io-pre">
            <span className="io-line-mask">
              <span>{hero.title}</span>
            </span>
            <span className="io-line-mask">
              <span className="io-g">
                {hero.titleAccent}
                <svg className="io-tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path data-io-draw="" pathLength={1} d="M3 13.5 9 19.5 21 5" />
                </svg>
              </span>
            </span>
          </h1>
          <div className="io-hero-row">
            <div>
              <p className="io-lead io-pre" data-io-fade="">
                {hero.subtitle}
              </p>
              <ul className="io-proof io-pre" data-io-fade="">
                {hero.proof.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="sv-actions io-actions io-pre" data-io-fade="">
              <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg">
                {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/contatti" className="sv-btn sv-btn--light sv-btn--lg">
                {hero.secondaryCta}
              </Link>
            </div>
          </div>
          <OrderBench />
        </div>
      </section>

      <section className="io-band" aria-labelledby="formati-title">
        <div className="io-wrap">
          <div className="io-band-head">
            <h2 id="formati-title" className="io-h2" data-io-split="">
              Ogni cliente ordina <span style={{ color: "var(--io-green-night)" }}>a modo suo.</span>
            </h2>
            <p>{site.problem.intro.replace(/^Ogni cliente ordina a modo suo\.\s*/, "")}</p>
          </div>
        </div>
        <div aria-hidden="true">
          <div className="io-strip" data-io-row="left">
            {[...fragsA, ...fragsA].map((f, i) => (
              <div key={i} className={`io-frag ${f.kind}`}>
                <div className="k">
                  <span>{f.k[0]}</span>
                  <span>{f.k[1]}</span>
                </div>
                <div style={{ whiteSpace: "pre-line" }}>{f.t}</div>
              </div>
            ))}
          </div>
          <div className="io-strip" data-io-row="right">
            {[...fragsB, ...fragsB].map((f, i) => (
              <div key={i} className={`io-frag ${f.kind}`}>
                <div className="k">
                  <span>{f.k[0]}</span>
                  <span>{f.k[1]}</span>
                </div>
                <div style={{ whiteSpace: "pre-line" }}>{f.t}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="sr-only">Esempi fittizi di ordini arrivati per email, PDF, foto e WhatsApp, e delle righe abbinate al catalogo.</p>
      </section>

      <section className="io-section" aria-labelledby="numeri-title">
        <div className="io-wrap">
          <h2 id="numeri-title" className="sr-only">
            Inordine in tre numeri
          </h2>
          <div className="io-facts" role="list">
            {[
              { k: "Formati letti", v: "4 formati", t: "Email, PDF dei gestionali dei clienti, foto di fogli scritti a mano e messaggi inoltrati da WhatsApp." },
              { k: "Per confermare", v: "1 clic", t: "Di un operatore per confermare. Nessun ordine entra nel gestionale senza una persona." },
              {
                k: "Per partire",
                v: start?.priceLabel ?? "149 €",
                t: "Al mese per partire, IVA esclusa. Senza vincoli: disdici quando vuoi dall'area clienti.",
              },
            ].map((f, i) => (
              <div key={f.k} className="io-fact" role="listitem" data-io-in={i}>
                <span className="io-mono">
                  {String(i + 1).padStart(2, "0")} · {f.k}
                </span>
                <strong data-io-count="">{f.v}</strong>
                <p>{f.t}</p>
              </div>
            ))}
          </div>
          <p className="io-statement" data-io-words="">
            {site.problem.title}.{" "}
            <span className="io-g">Inordine fa la parte noiosa e lascia a te l&apos;ultima parola.</span>
          </p>
        </div>
      </section>

      <section id="come-funziona" className="io-steps" aria-labelledby="come-funziona-title">
        <div className="io-wrap">
          <Head n="01" label="Come funziona" aside="Quattro passaggi" id="come-funziona-title" title={steps.title} intro={steps.intro} />
          <div className="io-steps-track">
            <div className="io-steps-sticky">
              <div className="io-steps-col">
                <ol className="io-steps-list">
                  {steps.items.map((s, i) => (
                    <li key={s.title}>
                      <span className="n">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3>{s.title}</h3>
                        <p>{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="io-stage">
                {pannelli.map((p, i) => (
                  <div key={p.top[0]} className="io-panel">
                    <div className="io-step-copy">
                      <span className="io-mono">Passaggio {String(i + 1).padStart(2, "0")}</span>
                      <h3>{steps.items[i].title}</h3>
                      <p>{steps.items[i].text}</p>
                    </div>
                    <div className="io-pane-top io-mono">
                      <span>
                        <b>{p.top[0]}</b>
                      </span>
                      <span>{p.top[1]}</span>
                    </div>
                    <div className="io-panel-body">{p.body}</div>
                    <p className="io-panel-foot io-mono" style={{ margin: 0 }}>
                      {p.foot} · esempio, dati fittizi
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="sv-actions" style={{ marginTop: 48 }}>
            <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg">
              Provalo con un tuo ordine <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="io-section" aria-labelledby="costo">
        <div className="io-wrap">
          <Head
            n="02"
            label="Il conto"
            aside="Le ipotesi sono scritte sotto"
            id="costo"
            title="Quanto ti costa oggi ricopiare gli ordini?"
            intro="Metti i tuoi numeri: il conto è tuo e le ipotesi sono scritte sotto."
          />
          <RoiCalculator />
        </div>
      </section>

      <section className="io-section" style={{ paddingTop: 0 }} aria-labelledby="scheda">
        <div className="io-wrap">
          <Head n="03" label="Cosa sa fare" aside="Scheda tecnica" id="scheda" title={features.title} intro={features.intro} />
          <ul className="io-spec">
            {features.items.map((f, i) => (
              <li key={f.title} data-io-in={i % 3}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="prezzi" className="io-section" style={{ paddingTop: 0 }} aria-labelledby="prezzi-title">
        <div className="io-wrap">
          <Head n="04" label="Prezzi" aside="IVA esclusa · disdici quando vuoi" id="prezzi-title" title={pricing.title} intro={pricing.intro} />
          <Plans />
          <p className="sv-small sv-plans-note">{pricing.note}</p>
        </div>
      </section>

      <section id="faq" className="io-section" style={{ paddingTop: 0 }} aria-labelledby="faq-title">
        <div className="io-wrap sv-faq-grid">
          <div>
            <p className="io-mono" style={{ color: "var(--io-ink-2)", margin: "0 0 20px" }}>
              05 · Domande
            </p>
            <h2 id="faq-title" className="io-h2" data-io-split="">
              Domande che ci fanno i titolari
            </h2>
            <p className="io-lead" style={{ marginTop: 24 }}>
              Non trovi la risposta? <Link href="/contatti">Scrivici</Link>: rispondiamo noi, da Bergamo, non un bot.
            </p>
          </div>
          <Faq items={site.faq} />
        </div>
      </section>

      <section className="io-section" style={{ paddingTop: 0 }} aria-labelledby="guide-title">
        <div className="io-wrap">
          <Head
            n="06"
            label="Guide"
            aside="Gratis, senza registrazione"
            id="guide-title"
            title="Guide pratiche"
            intro="Risposte chiare, aggiornate e con le fonti. Gratis, senza registrazione."
          />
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

      <section className="io-close" aria-labelledby="cta-title">
        <div className="io-wrap io-close-grid">
          <div>
            <p className="io-mono">Il pilota</p>
            <h2 id="cta-title">
              Mandaci 10 ordini veri. <span className="io-g">Ti mostriamo il risultato.</span>
            </h2>
            <p className="io-close-text">{finalCta.text}</p>
          </div>
          <div className="io-form">
            <LeadForm topics={site.contact.topics} compact />
          </div>
        </div>
      </section>

      <JsonLd data={softwareSchema()} />
      <JsonLd data={faqSchema(site.faq)} />
    </>
  );
}
