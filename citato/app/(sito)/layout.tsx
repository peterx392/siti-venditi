import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Motion } from "@/components/Motion";
import { EdMotion } from "@/components/ed/EdMotion";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import "../site.css";
import "../citato-ed.css";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="sv" data-product={site.product}>
      <a href="#contenuto" className="skip-link">
        Vai al contenuto
      </a>
      <Header />
      <main id="contenuto">{children}</main>
      <Footer />
      <Motion />
      <EdMotion />
      <JsonLd data={organizationSchema()} />
      <JsonLd data={websiteSchema()} />
    </div>
  );
}
