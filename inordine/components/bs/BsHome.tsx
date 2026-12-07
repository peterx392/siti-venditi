import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { LeadForm } from "@/components/LeadForm";
import { Plans } from "@/components/Plans";
import { bs } from "@/lib/bs";
import { guides } from "@/lib/guides";
import { site } from "@/lib/site";
import type { BsImage } from "./types";

/**
 * Home nello stile "grande e netto" (riferimento di principio: bendingspoons.com, riscritto da zero).
 * Struttura: titolo enorme con due parole in corsivo · muro di schermate che scorre · tre numeri ·
 * tre paragrafi · schede di prodotto con foto e fatti · come funziona · funzioni · prezzi · guide · FAQ · contatto.
 * Le foto sono schermate vere dell'app con dati d'esempio; i numeri vengono da site.ts e lib/bs.ts.
 */

/** Mette in corsivo (serif) le parole indicate in bs.heroEm, senza cambiare il testo. */
function withEm(text: string): ReactNode[] {
  const words = [...bs.heroEm].sort((a, b) => b.length - a.length);
  if (!words.length) return [text];
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(re).map((part, i) => (words.includes(part) ? <em key={i} className="bs-em">{part}</em> : part));
}

function Shot({ img, eager = false, className = "" }: { img: BsImage; eager?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`bs-shot ${className}`}
      src={img.src}
      alt={img.alt}
      width={img.w}
      height={img.h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      style={img.pos ? { objectPosition: img.pos } : undefined}
    />
  );
}

export function BsHome({ extra }: { extra?: ReactNode }) {
  const { hero, problem, steps, features, pricing, finalCta } = site;
  const rowA = bs.wall;
  const rowB = [...bs.wall.slice(2), ...bs.wall.slice(0, 2)];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="bs-hero" aria-labelledby="titolo">
        <div className="sv-wrap bs-hero-text">
          <p className="bs-kicker">{hero.eyebrow}</p>
          <h1 id="titolo" className="bs-h1">
            {withEm(hero.title)} {withEm(hero.titleAccent)}
          </h1>
          <p className="bs-lead">{hero.subtitle}</p>
          <div className="bs-actions">
            <Link href="/demo" className="sv-btn sv-btn--dark sv-btn--lg">
              {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/contatti" className="sv-btn bs-btn-outline sv-btn--lg">
              {hero.secondaryCta}
            </Link>
          </div>
        </div>

        <div className="bs-wall" aria-label={`Schermate di ${site.name} con dati d'esempio`}>
          {[rowA, rowB].map((row, r) => (
            <div key={r} className={`bs-wall-row ${r ? "is-rev" : ""}`}>
              <div className="bs-wall-track">
                {[...row, ...row].map((img, i) => (
                  <figure key={i} className="bs-wall-card" aria-hidden={i >= row.length || r === 1 ? true : undefined}>
                    <Shot img={i >= row.length || r === 1 ? { ...img, alt: "" } : img} eager={r === 0 && i < 3} />
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="sv-wrap bs-caption">Schermate vere dell&apos;app, con dati d&apos;esempio.</p>

        <div className="sv-wrap">
          <h2 className="sv-sr">{problem.title}</h2>
          <ul className="bs-stats">
            {problem.points.map((p) => (
              <li key={p.value}>
                <span className="bs-stat-value">{p.value}</span>
                <span className="bs-stat-label">{p.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Tre paragrafi ---------- */}
      <section className="bs-intro" aria-label={`Cos'è ${site.name}`}>
        <div className="sv-wrap bs-intro-grid">
          {bs.intro.map((t, i) => (
            <p key={i} className={i === 0 ? "bs-intro-first" : ""}>
              {t}
            </p>
          ))}
        </div>
      </section>

      {/* ---------- Schede di prodotto ---------- */}
      <section className="bs-section" aria-labelledby="prodotto-title">
        <div className="sv-wrap">
          <div className="bs-head">
            <h2 id="prodotto-title" className="bs-h2">
              Cosa fa <em className="bs-em">{site.name}</em>
            </h2>
            <p className="bs-head-text">{features.intro}</p>
          </div>
          <div className="bs-cards">
            {bs.cards.map((c, i) => (
              <article key={c.title} className={`bs-card ${i % 2 ? "is-flip" : ""}`}>
                <div className="bs-card-media">
                  <Shot img={c.img} />
                </div>
                <div className="bs-card-body">
                  <p className="bs-kicker">{c.kicker}</p>
                  <h3 className="bs-h3">{c.title}</h3>
                  <p className="bs-card-text">{c.text}</p>
                  <dl className="bs-facts">
                    {c.facts.map((f) => (
                      <div key={f.label}>
                        <dt>{f.value}</dt>
                        <dd>{f.label}</dd>
                      </div>
                    ))}
                  </dl>
                  {c.link ? (
                    <Link href={c.link.href} className="bs-link">
                      {c.link.label} <ArrowUpRight size={18} aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Come funziona ---------- */}
      <section id="come-funziona" className="bs-section bs-section--gray" aria-labelledby="come-funziona-title">
        <div className="sv-wrap">
          <div className="bs-head">
            <h2 id="come-funziona-title" className="bs-h2">
              {steps.title}
            </h2>
            <p className="bs-head-text">{steps.intro}</p>
          </div>
          <ol className="bs-steps">
            {steps.items.map((s, i) => (
              <li key={s.title} className="bs-step">
                <span className="bs-step-art" aria-hidden="true" data-n={i} />
                <span className="bs-step-n">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="bs-h4">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {extra}

      {/* ---------- Funzioni ---------- */}
      <section className="bs-section" aria-labelledby="funzioni-title">
        <div className="sv-wrap">
          <div className="bs-head">
            <h2 id="funzioni-title" className="bs-h2">
              {features.title}
            </h2>
          </div>
          <ul className="bs-features">
            {features.items.map((f) => (
              <li key={f.title}>
                <span className="bs-feature-icon" aria-hidden="true">
                  <Icon name={f.icon} size={22} />
                </span>
                <h3 className="bs-h4">{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Prezzi ---------- */}
      <section id="prezzi" className="bs-section bs-section--gray" aria-labelledby="prezzi-title">
        <div className="sv-wrap">
          <div className="bs-head">
            <h2 id="prezzi-title" className="bs-h2">
              {pricing.title}
            </h2>
            <p className="bs-head-text">{pricing.intro}</p>
          </div>
          <Plans />
          <p className="bs-note">{pricing.note}</p>
        </div>
      </section>

      {/* ---------- Guide ---------- */}
      {guides.length > 0 && (
        <section className="bs-section" aria-labelledby="guide-title">
          <div className="sv-wrap">
            <div className="bs-head">
              <h2 id="guide-title" className="bs-h2">
                Da <em className="bs-em">leggere</em>
              </h2>
              <Link href="/guide" className="bs-link">
                Tutte le guide <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <ul className="bs-guides">
              {guides.slice(0, 3).map((g, i) => (
                <li key={g.slug}>
                  <Link href={`/guide/${g.slug}`} className="bs-guide">
                    <span className="bs-guide-art" aria-hidden="true" data-n={i}>
                      <span>{g.readingMinutes} min</span>
                    </span>
                    <span className="bs-guide-title">{g.title}</span>
                    <span className="sv-btn bs-btn-outline sv-btn--sm bs-guide-btn">Leggi</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ---------- FAQ ---------- */}
      <section id="faq" className="bs-section bs-section--gray" aria-labelledby="faq-title">
        <div className="sv-wrap bs-faq">
          <h2 id="faq-title" className="bs-h2">
            Domande <em className="bs-em">frequenti</em>
          </h2>
          <Faq items={site.faq} />
        </div>
      </section>

      {/* ---------- Contatto finale ---------- */}
      <section className="bs-final" aria-labelledby="cta-title">
        <div className="sv-wrap bs-final-grid">
          <div>
            <h2 id="cta-title" className="bs-h2">
              {finalCta.title}
            </h2>
            <p className="bs-final-text">{finalCta.text}</p>
            <Link href="/demo" className="sv-btn sv-btn--white sv-btn--lg">
              {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div className="bs-final-form">
            <LeadForm topics={site.contact.topics} compact />
          </div>
        </div>
      </section>
    </>
  );
}
