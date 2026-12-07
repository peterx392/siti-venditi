import { ArrowRight, BarChart3, Check, Inbox, Lock, Plug, Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { LeadForm } from "@/components/LeadForm";
import { Plans } from "@/components/Plans";
import { Reveal } from "@/components/Reveal";
import { Facts, Head, Rail, Stack, type StackItem, type TileData } from "@/components/Sv";
import { RoiCalculator } from "@/components/product/RoiCalculator";
import { appConfig } from "@/lib/app-config";
import { guides } from "@/lib/guides";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

const icons = { Inbox, Search, ShieldCheck, Plug, BarChart3, Lock } as const;

/** Lo stesso ordine d'esempio (dati fittizi) che attraversa tutta la pagina. */
const tiles: TileData[] = [
  {
    tone: "t1",
    label: "Email",
    title: "L'ordine arriva come sempre",
    body: (
      <>
        <p className="mono sv-mini-muted">acquisti@officine-demo.it</p>
        <p style={{ fontWeight: 600, margin: "6px 0 4px" }}>Ordine sett. 50</p>
        <p>Ci servono 120 rotoli del solito nastro e 200 scatole 60×40×40. Entro venerdì.</p>
      </>
    ),
  },
  {
    tone: "ink",
    label: "PDF",
    title: "Anche dai gestionali dei clienti",
    body: (
      <>
        <div className="sv-mini-row mono"><span>ODA 2026/1187</span><span>p. 1/1</span></div>
        <div className="sv-mini-row mono"><span>Film 23µ h500</span><span>2 CT</span></div>
        <div className="sv-mini-row mono"><span>Guanti nitrile L</span><span>10 CF</span></div>
      </>
    ),
  },
  {
    tone: "t2",
    label: "Foto",
    title: "E dal foglio scritto a mano",
    body: (
      <>
        <p style={{ fontStyle: "italic", fontSize: "0.95rem" }}>nastro trasp. 48 → 120</p>
        <p style={{ fontStyle: "italic", fontSize: "0.95rem" }}>scatole 60x40x40 → 200</p>
        <p className="sv-mini-muted" style={{ marginTop: 6 }}>foto_banco.jpg · 1,2 MB</p>
      </>
    ),
  },
  {
    tone: "t4",
    label: "Abbinamento",
    title: "Il codice giusto, dal tuo catalogo",
    body: (
      <>
        <p className="sv-mini-muted">“il solito nastro”</p>
        <p className="mono" style={{ fontWeight: 600, margin: "6px 0" }}>NST-4850</p>
        <span className="sv-tag sv-tag--ok">sicuro · storico del cliente</span>
      </>
    ),
  },
  {
    tone: "t3",
    label: "Dubbi",
    title: "Le righe incerte, in evidenza",
    body: (
      <>
        <div className="sv-mini-row"><span className="mono">GNT-NIT-L</span><span className="sv-tag sv-tag--warn">verifica</span></div>
        <div className="sv-mini-row"><span className="mono">GNT-NIT-M</span><span className="sv-mini-muted">alternativa</span></div>
      </>
    ),
  },
  {
    tone: "t1",
    label: "Export",
    title: "Tu confermi, va nel gestionale",
    body: (
      <>
        <div className="sv-mini-row"><span>4 righe · confermato</span><Check size={16} aria-hidden="true" /></div>
        <div className="sv-mini-row mono"><span>ordine_0412.xml</span><span className="sv-mini-muted">Easyfatt</span></div>
      </>
    ),
  },
];

const visuals = [
  <div key="v1" className="sv-mini">
    <div className="sv-mini-row"><span style={{ fontWeight: 600 }}>Casella ordini</span><span className="sv-tag">3 nuovi</span></div>
    <div className="sv-mini-row"><span>Ordine sett. 50 · Officine Demo</span><span className="sv-tag sv-tag--ok">ordine</span></div>
    <div className="sv-mini-row"><span>Conferma ODA 1187 · Edil Esempio</span><span className="sv-tag sv-tag--ok">ordine</span></div>
    <div className="sv-mini-row"><span>Newsletter fiera di marzo</span><span className="sv-tag">ignorato</span></div>
  </div>,
  <div key="v2" className="sv-mini">
    <p className="sv-mini-muted" style={{ marginBottom: 10 }}>“120 rotoli del solito nastro”</p>
    <div className="sv-mini-row"><span className="sv-mini-muted">Cliente</span><span>Officine Demo</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Quantità</span><span className="mono">120</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Unità</span><span className="mono">rotolo</span></div>
    <div className="sv-mini-row"><span className="sv-mini-muted">Consegna</span><span>entro venerdì</span></div>
  </div>,
  <div key="v3" className="sv-mini">
    <div className="sv-mini-row"><span className="mono">NST-4850</span><span className="sv-tag sv-tag--ok">sicuro</span></div>
    <div className="sv-mini-row"><span className="mono">FLM-2350</span><span className="sv-tag sv-tag--ok">sicuro</span></div>
    <div className="sv-mini-row"><span className="mono">GNT-NIT-L</span><span className="sv-tag sv-tag--warn">verifica</span></div>
    <div className="sv-mini-row"><span className="mono">SCT-6040</span><span className="sv-tag sv-tag--ok">sicuro</span></div>
  </div>,
  <div key="v4" className="sv-mini">
    <div className="sv-mini-row"><span style={{ fontWeight: 600 }}>Ordine cliente · Officine Demo</span><span className="sv-mini-muted">4 righe</span></div>
    <div className="sv-mini-row"><span>Visto di M.R. alle 08:14</span><Check size={16} aria-hidden="true" /></div>
    <div className="sv-mini-row"><span className="mono">ordine_0412.xml</span><span className="sv-tag sv-tag--accent">pronto per Easyfatt</span></div>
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
  const start = appConfig.plans.find((p) => p.name === "Start");

  return (
    <>
      <section className="sv-hero" aria-labelledby="titolo">
        <div className="sv-wrap">
          <Reveal>
            <p className="sv-kicker">{hero.eyebrow}</p>
          </Reveal>
          <Reveal delay={60}>
            <h1 id="titolo" className="sv-h1">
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
        <Rail tiles={tiles} label="Un ordine d'esempio, dall'email al gestionale" note="Esempi con nomi e dati fittizi." />
      </section>

      <section className="sv-section" aria-label="Inordine in tre numeri">
        <div className="sv-wrap">
          <Facts
            label="Inordine in tre numeri"
            items={[
              { value: "4 formati", text: "Email, PDF dei gestionali dei clienti, foto di fogli scritti a mano e messaggi inoltrati da WhatsApp." },
              { value: "1 clic", text: "Di un operatore per confermare. Nessun ordine entra nel gestionale senza una persona." },
              { value: start?.priceLabel ?? "149 €", text: "Al mese per partire, IVA esclusa. Senza vincoli: disdici quando vuoi dall'area clienti." },
            ]}
          />
        </div>
      </section>

      <section className="sv-section--tight" aria-label="Il problema">
        <div className="sv-wrap">
          <Reveal>
            <p className="sv-statement">
              Ogni cliente ordina a modo suo.{" "}
              <span className="sv-dim">
                Qualcuno in ufficio legge, cerca i codici e ricopia. Inordine fa la parte noiosa e lascia a te l&apos;ultima parola.
              </span>
            </p>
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
                Provalo con un tuo ordine <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="sv-section sv-section--gray" aria-labelledby="costo">
        <div className="sv-wrap">
          <Head
            id="costo"
            label="Il conto"
            title="Quanto ti costa oggi ricopiare gli ordini?"
            intro="Metti i tuoi numeri: il conto è tuo e le ipotesi sono scritte sotto."
          />
          <Reveal>
            <RoiCalculator />
          </Reveal>
        </div>
      </section>

      <section className="sv-section" aria-labelledby="scheda">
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
              Domande che ci fanno i titolari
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
          <Head id="guide-title" label="Guide" title="Guide pratiche" intro="Risposte chiare, aggiornate e con le fonti. Gratis, senza registrazione." />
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
                  Il pilota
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
