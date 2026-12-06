import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { guides } from "@/lib/guides";
import { breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Guide",
  description: `Guide pratiche di ${site.name}: risposte chiare, aggiornate e con le fonti.`,
  alternates: { canonical: "/guide" },
};

export default function GuideIndex() {
  return (
    <section className="section page-top">
      <div className="container">
        <p className="eyebrow">Guide</p>
        <h1 className="h1">Guide pratiche</h1>
        <p className="section-intro">Ogni guida parte dalla risposta, poi spiega i dettagli e cita le fonti ufficiali.</p>
        <ol className="idx mt-32">
          {guides.map((g, i) => (
            <li key={g.slug}>
              <Link href={`/guide/${g.slug}`}>
                <span className="idx-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="idx-title">
                  {g.title}
                  <span className="idx-desc">{g.description}</span>
                </span>
                <span className="idx-meta">
                  {new Date(g.updated).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" })} · {g.readingMinutes} min
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Guide", path: "/guide" }])} />
    </section>
  );
}
