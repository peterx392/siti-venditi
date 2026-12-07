import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { LeadForm } from "@/components/LeadForm";
import { Plans } from "@/components/Plans";
import { bs } from "@/lib/bs";
import { guides } from "@/lib/guides";
import { site } from "@/lib/site";
import { BsArt } from "./BsArt";
import { BsGuides } from "./BsGuides";
import { BsReel } from "./BsReel";
import type { BsImage } from "./types";

/**
 * Home nello stile di bendingspoons.com: stessi principi (nero pieno in apertura, titolo enorme con parole
 * in corsivo serif colorato, carosello curvo di schede, numeri giganti, paragrafi che si accendono,
 * schede pastello con l'app che esce dal bordo, schede nere con disegni al tratto, footer con il nome
 * a tutta larghezza), con testi, immagini e marchio nostri.
 * Ogni sezione dichiara il suo tema (data-nav) così l'header cambia colore sopra il nero e sopra il bianco.
 */

/** Mette in corsivo (serif, colore d'accento) le parole indicate in bs.heroEm, senza cambiare il testo. */
function withEm(text: string): ReactNode[] {
  const words = [...bs.heroEm].sort((a, b) => b.length - a.length);
  if (!words.length) return [text];
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(re).map((part, i) => (words.includes(part) ? <em key={i} className="bs-em">{part}</em> : part));
}

/** Paragrafo diviso in parole che si accendono mentre scorri; le parti tra *asterischi* vanno nel colore d'accento. */
function LitParagraph({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const out: ReactNode[] = [];
  let k = 0;
  for (const part of parts) {
    const acc = part.startsWith("*") && part.endsWith("*");
    const clean = acc ? part.slice(1, -1) : part;
    for (const tok of clean.split(/(\s+)/)) {
      if (!tok) continue;
      if (/^\s+$/.test(tok)) out.push(" ");
      else
        out.push(
          <span key={k++} className={`w${acc ? " is-acc" : ""}`}>
            {tok}
          </span>
        );
    }
  }
  return (
    <p className="bs-say" data-sv-words>
      {out}
    </p>
  );
}

function Shot({ img, className = "" }: { img: BsImage; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={img.src}
      alt={img.alt}
      width={img.w}
      height={img.h}
      loading="lazy"
      decoding="async"
      style={img.pos ? { objectPosition: img.pos } : undefined}
    />
  );
}

export function BsHome({ extra }: { extra?: ReactNode }) {
  const { hero, steps, features, pricing, finalCta } = site;

  return (
    <>
      {/* ---------- Apertura: titolo + carosello curvo ---------- */}
      <section className="bs-hero" data-nav="dark" aria-labelledby="titolo">
        <div className="bs-hero-copy">
          <p className="bs-eyebrow">{hero.eyebrow}</p>
          <h1 id="titolo" className={`bs-h1 ${hero.title.length + hero.titleAccent.length > 60 ? "is-long" : ""}`}>
            {withEm(hero.title)} <br className="bs-br" />
            {withEm(hero.titleAccent)}
          </h1>
        </div>

        <BsReel cards={bs.reel} label={`${site.name}: formati che legge e schermate dell'app con dati d'esempio`} />

        <div className="bs-hero-foot">
          <p className="bs-hero-sub">{hero.subtitle}</p>
          <div className="bs-actions">
            <Link href="/demo" className="bs-pill bs-pill--light bs-pill--lg">
              {hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/contatti" className="bs-pill bs-pill--ghost bs-pill--lg">
              {hero.secondaryCta}
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Numeri giganti ---------- */}
      <section className="bs-stats" data-nav="dark" aria-label="In numeri">
        <div className="bs-wrap">
          {bs.stats.map((s) => (
            <p key={s.num + s.word} className="bs-stat" data-sv-inview>
              <span className="bs-stat-num" data-sv-count>
                {s.num}
              </span>
              {s.word.startsWith("%") ? "" : " "}
              {s.word}
              <span className="bs-stat-label">{s.label}</span>
            </p>
          ))}
        </div>
      </section>

      {/* ---------- Tre paragrafi che si accendono ---------- */}
      <section className="bs-says" data-nav="dark" aria-label={`Cos'è ${site.name}`}>
        <div className="bs-wrap">
          {bs.intro.map((t) => (
            <LitParagraph key={t} text={t} />
          ))}
        </div>
      </section>

      {/* ---------- Schede pastello ---------- */}
      <section className="bs-products" data-nav="light" aria-labelledby="prodotto-title">
        <div className="bs-wrap">
          <h2 id="prodotto-title" className="bs-h2">
            Cosa fa <em className="bs-em-ink">{site.name}</em>
          </h2>
          <p className="bs-h2-sub">{features.intro}</p>
          <div className="bs-pgrid">
            {bs.cards.map((c) => (
              <article
                key={c.title}
                className="bs-pcard"
                data-sv-inview
                style={{ ["--c" as string]: c.color }}
              >
                <div className="bs-pcard-body">
                  <div className="bs-pcard-top">
                    <h3 className="bs-pcard-name">{c.kicker}</h3>
                    {c.link ? (
                      <Link href={c.link.href} className="bs-chip">
                        {c.link.label} <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                  <ul className="bs-pcard-list">
                    <li className="bs-pcard-meta">
                      <Sparkles size={16} aria-hidden="true" /> {c.title}
                    </li>
                    <li>{c.text}</li>
                    {c.facts.map((f) => (
                      <li key={f.label}>
                        <strong>{f.value}</strong> {f.label}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={`bs-pcard-media ${c.img.mobile ? "is-phone" : ""}`}>
                  <Shot img={c.img} />
                </div>
              </article>
            ))}
          </div>
          <div className="bs-more">
            <span aria-hidden="true" />
            <Link href="/demo">{hero.primaryCta}</Link>
            <span aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ---------- Come funziona: schede nere con disegni al tratto ---------- */}
      <section id="come-funziona" className="bs-tech" data-nav="dark" aria-labelledby="come-funziona-title">
        <div className="bs-wrap">
          <h2 id="come-funziona-title" className="bs-h2">
            {steps.title}
          </h2>
          <p className="bs-h2-sub">{steps.intro}</p>
          <ol className="bs-tgrid">
            {steps.items.map((s, i) => (
              <li key={s.title} className="bs-tcard" data-sv-inview>
                <div className="bs-tcard-copy">
                  <span className="bs-tcard-n">
                    {String(i + 1).padStart(2, "0")} / {String(steps.items.length).padStart(2, "0")}
                  </span>
                  <h3 className="bs-tcard-title">{s.title}</h3>
                  <p>{s.text}</p>
                </div>
                <BsArt n={i} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      {extra}

      {/* ---------- Funzioni ---------- */}
      <section className="bs-features" data-nav="dark" aria-labelledby="funzioni-title">
        <div className="bs-wrap">
          <h2 id="funzioni-title" className="bs-h2">
            {features.title}
          </h2>
          <ul className="bs-fgrid">
            {features.items.map((f) => (
              <li key={f.title} className="bs-fcard" data-sv-inview>
                <span className="bs-fcard-icon" aria-hidden="true">
                  <Icon name={f.icon} size={20} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Prezzi ---------- */}
      <section id="prezzi" className="bs-pricing" data-nav="light" aria-labelledby="prezzi-title">
        <div className="bs-wrap">
          <h2 id="prezzi-title" className="bs-h2">
            {pricing.title}
          </h2>
          <p className="bs-h2-sub">{pricing.intro}</p>
          <Plans />
          <p className="bs-note">{pricing.note}</p>
        </div>
      </section>

      {/* ---------- Guide: carosello ---------- */}
      {guides.length > 0 && (
        <section className="bs-guides" data-nav="dark" aria-labelledby="guide-title">
          <h2 id="guide-title" className="bs-h2">
            Da <em className="bs-em">leggere</em>
          </h2>
          <BsGuides
            items={guides.slice(0, 6).map((g, i) => ({
              href: `/guide/${g.slug}`,
              title: g.title,
              minutes: g.readingMinutes,
              color: bs.cards[i % bs.cards.length].color,
            }))}
          />
          <div className="bs-more bs-more--dark">
            <span aria-hidden="true" />
            <Link href="/guide">Tutte le guide</Link>
            <span aria-hidden="true" />
          </div>
        </section>
      )}

      {/* ---------- Domande ---------- */}
      <section id="faq" className="bs-faq" data-nav="light" aria-labelledby="faq-title">
        <div className="bs-wrap bs-faq-grid">
          <h2 id="faq-title" className="bs-h2">
            Domande <em className="bs-em-ink">frequenti</em>
          </h2>
          <Faq items={site.faq} />
        </div>
      </section>

      {/* ---------- Chiamata finale su fondo colorato ---------- */}
      <section className="bs-final" data-nav="light" aria-labelledby="cta-title">
        <div className="bs-wrap bs-final-grid">
          <div className="bs-final-copy">
            <h2 id="cta-title" className="bs-h2">
              {finalCta.title}
            </h2>
            <p>{finalCta.text}</p>
            <Link href="/demo" className="bs-pill bs-pill--dark bs-pill--lg">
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
