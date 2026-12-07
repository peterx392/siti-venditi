import type { Metadata } from "next";
import { Info } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { Demo } from "@/components/product/Demo";
import { demoSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: site.demo.title,
  description: site.demo.metaDescription ?? site.demo.intro,
  alternates: { canonical: "/demo" },
};

export default function DemoPage() {
  return (
    <section className="section page-top">
      <JsonLd data={demoSchema()} />
      <div className="container">
        <p className="eyebrow">Demo gratuita</p>
        <h1 className="h1">{site.demo.title}</h1>
        <p className="section-intro">{site.demo.intro}</p>
        <Demo />
        <p className="demo-disclaimer small muted">
          <Info size={14} aria-hidden="true" /> {site.demo.disclaimer}
        </p>
      </div>
    </section>
  );
}
