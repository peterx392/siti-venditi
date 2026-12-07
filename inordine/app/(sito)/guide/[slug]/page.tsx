import type { Metadata } from "next";
import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { guides } from "@/lib/guides";
import { articleSchema, breadcrumbSchema, faqSchema } from "@/lib/schema";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  if (!g) return {};
  return {
    title: g.seoTitle ?? g.title,
    description: g.description,
    alternates: { canonical: `/guide/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.description, modifiedTime: g.updated },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  if (!g) notFound();
  const others = guides.filter((x) => x.slug !== g.slug);
  const updated = new Date(g.updated).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

  return (
    <article className="section page-top">
      <div className="container article">
        <nav className="breadcrumb small muted" aria-label="Percorso">
          <Link href="/">Home</Link> / <Link href="/guide">Guide</Link>
        </nav>
        <h1 className="h1">{g.title}</h1>
        <p className="small muted">
          Aggiornata il <time dateTime={g.updated}>{updated}</time> · {g.readingMinutes} min di lettura · a cura di {site.name}
        </p>

        <div className="answer-box">
          <p className="answer-label">In breve</p>
          <p>{g.answer}</p>
        </div>

        <div className="takeaways">
          <p className="strong">Punti chiave</p>
          <ul>
            {g.takeaways.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        {g.sections.map((s) => (
          <section key={s.heading} className="prose-section">
            <h2 className="h2-article">{s.heading}</h2>
            {s.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {s.list && (
              <ul>
                {s.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="prose-section">
          <h2 className="h2-article">Domande frequenti</h2>
          <Faq items={g.faq} />
        </section>

        <section className="prose-section sources">
          <h2 className="h2-article">Fonti</h2>
          <ul>
            {g.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.title} <ExternalLink size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="small muted">
            Questa guida ha scopo informativo e non sostituisce una consulenza professionale. Se trovi un errore, scrivici a{" "}
            <a href={`mailto:${site.legal.email}`}>{site.legal.email}</a>.
          </p>
        </section>

        <div className="card article-cta">
          <div>
            <p className="strong">{site.demo.title}</p>
            <p className="muted">{site.demo.intro}</p>
          </div>
          <Link href="/demo" className="btn btn-primary">
            Prova la demo <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {others.length > 0 && (
          <div className="mt-48">
            <p className="strong">Leggi anche</p>
            <ul className="related">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/guide/${o.slug}`}>{o.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <JsonLd data={articleSchema(g)} />
      <JsonLd data={faqSchema(g.faq)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Guide", path: "/guide" },
          { name: g.title, path: `/guide/${g.slug}` },
        ])}
      />
    </article>
  );
}
