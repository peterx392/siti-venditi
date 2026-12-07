import { BsHome } from "@/components/bs/BsHome";
import { JsonLd } from "@/components/JsonLd";
import { faqSchema, softwareSchema } from "@/lib/schema";
import { site } from "@/lib/site";

/** Home: struttura comune in components/bs/BsHome.tsx, contenuti da lib/site.ts e lib/bs.ts. */
export default function Home() {
  return (
    <>
      <BsHome />
      <JsonLd data={softwareSchema()} />
      <JsonLd data={faqSchema(site.faq)} />
    </>
  );
}
