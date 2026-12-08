import { guides } from "@/lib/guides";
import { site } from "@/lib/site";
import { absoluteUrl } from "@/lib/url";

export const dynamic = "force-static";

/** /llms.txt: un riassunto in Markdown del sito, pensato per essere letto dagli assistenti AI. */
export function GET() {
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.llmsSummary}`,
    "",
    "## Pagine principali",
    "",
    `- [Home](${absoluteUrl("/")}): ${site.description}`,
    `- [Demo gratuita](${absoluteUrl("/demo")}): ${site.demo.intro}`,
    `- [Prezzi](${absoluteUrl("/#prezzi")}): ${site.pricing.plans.map((p) => `${p.name} ${p.price}${p.period}`).join("; ")}`,
    `- [Casi studio](${absoluteUrl("/casi-studio")}): ricerche indipendenti (Harvard, UC Berkeley, Cornell, Northwestern, Pew Research, BrightLocal, ISTAT) su quanto recensioni e visibilità online incidono su ricavi e scelte dei clienti, con contesto e fonti.`,
    `- [Contatti](${absoluteUrl("/contatti")}): ${site.contact.intro}`,
    "",
    "## Guide",
    "",
    ...guides.map((g) => `- [${g.title}](${absoluteUrl(`/guide/${g.slug}`)}): ${g.answer}`),
    "",
    "## Domande frequenti",
    "",
    ...site.faq.map((f) => `- **${f.q}** ${f.a}`),
    "",
    `Contatto: ${site.legal.email}`,
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
