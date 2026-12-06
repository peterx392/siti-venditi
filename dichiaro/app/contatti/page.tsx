import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { LeadForm } from "@/components/LeadForm";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contatti",
  description: site.contact.intro,
  alternates: { canonical: "/contatti" },
};

export default async function Contatti({ searchParams }: { searchParams: Promise<{ piano?: string }> }) {
  const { piano } = await searchParams;
  const topic = piano ? site.contact.topics.find((t) => t.toLowerCase().includes(piano.toLowerCase())) : undefined;
  return (
    <section className="section page-top">
      <div className="container contact-grid">
        <div>
          <p className="eyebrow">Contatti</p>
          <h1 className="h1">{site.contact.title}</h1>
          <p className="section-intro">{site.contact.intro}</p>
          {piano && (
            <p className="pill">
              Piano scelto: <strong>{piano}</strong>
            </p>
          )}
          <ul className="contact-list">
            <li>
              <Mail size={18} aria-hidden="true" /> <a href={`mailto:${site.legal.email}`}>{site.legal.email}</a>
            </li>
          </ul>
        </div>
        <div className="card form-card">
          <LeadForm topics={site.contact.topics} defaultTopic={topic} />
        </div>
      </div>
    </section>
  );
}
