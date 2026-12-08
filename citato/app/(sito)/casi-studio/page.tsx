import type { Metadata } from "next";
import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { chapters, EVIDENCE_CHECKED, lessons } from "@/lib/evidence";
import { breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import { absoluteUrl } from "@/lib/url";

const TITLE = "Essere trovati online fa guadagnare di più: casi studio e ricerche";
const DESCRIPTION =
  "Harvard, Berkeley, Cornell e Northwestern hanno misurato quanto valgono recensioni e visibilità online sui ricavi. I numeri, il contesto e le fonti.";

export const metadata: Metadata = {
  title: "Casi studio: visibilità online e ricavi",
  description: DESCRIPTION,
  alternates: { canonical: "/casi-studio" },
  openGraph: { type: "article", title: TITLE, description: DESCRIPTION, modifiedTime: EVIDENCE_CHECKED },
};

const checked = new Date(EVIDENCE_CHECKED).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

export default function CasiStudio() {
  const all = chapters.flatMap((c) => c.studies);
  return (
    <article className="section page-top cs">
      <div className="container">
        <nav className="breadcrumb small muted" aria-label="Percorso">
          <Link href="/">Home</Link> / Casi studio
        </nav>
        <header className="cs-head">
          <p className="eyebrow">Casi studio e ricerche</p>
          <h1 className="h1 cs-title">
            Essere trovati online <em>fa guadagnare di più.</em> Ecco quanto.
          </h1>
          <p className="section-intro">
            Non sono clienti di {site.name} e non sono promesse: sono {all.length} ricerche indipendenti di università e istituti, con il contesto in cui sono
            state misurate e il link alla fonte. Fonti verificate il <time dateTime={EVIDENCE_CHECKED}>{checked}</time>.
          </p>
          <nav className="cs-toc" aria-label="Capitoli">
            {chapters.map((c) => (
              <a key={c.id} href={`#${c.id}`}>
                <span className="cs-toc-k">{c.kicker}</span>
                {c.title}
              </a>
            ))}
          </nav>
        </header>

        {chapters.map((c) => (
          <section key={c.id} id={c.id} className="cs-chapter" aria-labelledby={`${c.id}-t`}>
            <div className="cs-chapter-head">
              <p className="cs-kicker">{c.kicker}</p>
              <h2 id={`${c.id}-t`} className="h2">
                {c.title}
              </h2>
              <p className="cs-intro">{c.intro}</p>
            </div>
            <div className="cs-grid">
              {c.studies.map((s) => (
                <figure key={s.id} id={s.id} className="cs-card">
                  <p className="cs-meta">
                    <span>{s.who}</span>
                    <span>{s.year}</span>
                  </p>
                  <p className="cs-figure">{s.figure}</p>
                  <p className="cs-claim">{s.claim}</p>
                  <figcaption>
                    <p className="cs-context">{s.context}</p>
                    {s.caveat && <p className="cs-caveat">Attenzione al metodo: {s.caveat}</p>}
                    <p className="cs-lesson">
                      <span>Cosa vuol dire per te</span>
                      {s.lesson}
                    </p>
                    <ul className="cs-sources">
                      {s.sources.map((src) => (
                        <li key={src.url}>
                          <a href={src.url} target="_blank" rel="noreferrer">
                            {src.title} <ExternalLink size={12} aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}

        <section className="cs-chapter" aria-labelledby="lezioni-t">
          <div className="cs-chapter-head">
            <p className="cs-kicker">In pratica</p>
            <h2 id="lezioni-t" className="h2">
              Tre cose da fare, in quest&apos;ordine
            </h2>
          </div>
          <ol className="cs-lessons">
            {lessons.map((l, i) => (
              <li key={l.title}>
                <span className="cs-n">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="h3">{l.title}</h3>
                <p>{l.text}</p>
                <Link href={l.href} className="link-arrow">
                  {l.cta} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
          <p className="field-hint mt-32">
            Nessuno può garantire una posizione su Google o nelle risposte delle AI: {site.name} misura ogni mese e ti dice cosa fare per aumentare la probabilità
            di essere consigliato.
          </p>
        </section>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITLE,
          description: DESCRIPTION,
          dateModified: EVIDENCE_CHECKED,
          inLanguage: "it-IT",
          mainEntityOfPage: absoluteUrl("/casi-studio"),
          author: { "@type": "Organization", name: site.name, url: absoluteUrl("/") },
          publisher: { "@type": "Organization", name: site.name, url: absoluteUrl("/") },
          citation: all.flatMap((s) => s.sources.map((src) => ({ "@type": "CreativeWork", name: src.title, url: src.url }))),
        }}
      />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Casi studio", path: "/casi-studio" }])} />
    </article>
  );
}
