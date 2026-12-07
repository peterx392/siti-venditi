import { BsHome } from "@/components/bs/BsHome";
import { JsonLd } from "@/components/JsonLd";
import { RoiCalculator } from "@/components/product/RoiCalculator";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

/** Home: struttura comune in components/bs/BsHome.tsx, contenuti da lib/site.ts e lib/bs.ts. */
export default function Home() {
  return (
    <>
      <BsHome extra={<RoiSection />} />
      <JsonLd data={softwareSchema()} />
      <JsonLd data={faqSchema(site.faq)} />
    </>
  );
}

/** Calcolatore del costo dell'inserimento manuale (numeri tuoi, nessuna promessa). */
function RoiSection() {
  return (
    <section id="costo" className="bs-section" aria-labelledby="costo-title">
      <div className="sv-wrap">
        <div className="bs-head">
          <h2 id="costo-title" className="bs-h2">
            Quanto ti costa <em className="bs-em">ricopiare</em>
          </h2>
          <p className="bs-head-text">Metti i tuoi numeri: il calcolo resta sul tuo computer.</p>
        </div>
        <RoiCalculator />
      </div>
    </section>
  );
}
