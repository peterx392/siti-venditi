import type { ReactNode } from "react";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/fragment-mono/400.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Motion } from "@/components/Motion";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { site } from "@/lib/site";
import "../site.css";
import "../bs.css";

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
      <JsonLd data={organizationSchema()} />
      <JsonLd data={websiteSchema()} />
    </div>
  );
}
