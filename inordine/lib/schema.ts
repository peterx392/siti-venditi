import { site } from "./site";
import type { Faq, Guide } from "./types";
import { absoluteUrl, siteUrl } from "./url";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl()}/#organization`,
    name: site.name,
    url: siteUrl(),
    logo: absoluteUrl("/icon.svg"),
    description: site.description,
    email: site.legal.email,
    areaServed: "IT",
    knowsLanguage: "it",
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl()}/#website`,
    name: site.name,
    url: siteUrl(),
    inLanguage: "it-IT",
    publisher: { "@id": `${siteUrl()}/#organization` },
  };
}

/** Prezzo leggibile ("149 €", "Da 590 €") → numero; "Da" diventa un prezzo minimo. */
function parsePrice(label: string): { value: string; from: boolean } | null {
  const value = label.replace(/[^\d,.]/g, "").replace(/\./g, "").replace(",", ".");
  if (!value || Number.isNaN(Number(value))) return null;
  return { value, from: /^\s*da\b/i.test(label) };
}

export function softwareSchema() {
  const offers = site.pricing.plans.flatMap((p) => {
    const parsed = parsePrice(p.price);
    if (!parsed) return [];
    const monthly = /mese/i.test(p.period);
    return [
      {
        "@type": "Offer",
        name: p.name,
        description: p.description,
        url: absoluteUrl("/#prezzi"),
        priceCurrency: "EUR",
        ...(parsed.from ? {} : { price: parsed.value }),
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          ...(parsed.from ? { minPrice: parsed.value } : { price: parsed.value }),
          priceCurrency: "EUR",
          valueAddedTaxIncluded: false,
          ...(monthly ? { unitCode: "MON", unitText: "mese", billingDuration: "P1M" } : {}),
        },
      },
    ];
  });
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name,
    applicationCategory: site.category,
    operatingSystem: "Web",
    description: site.description,
    url: siteUrl(),
    inLanguage: "it-IT",
    publisher: { "@id": `${siteUrl()}/#organization` },
    offers,
  };
}

/** La demo gratuita come applicazione web: chi la cita (motori e AI) capisce che si usa senza pagare. */
export function demoSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${site.name} · ${site.demo.title}`,
    url: absoluteUrl("/demo"),
    description: site.demo.intro,
    applicationCategory: site.category,
    operatingSystem: "Web",
    inLanguage: "it-IT",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    publisher: { "@id": `${siteUrl()}/#organization` },
  };
}

export function faqSchema(faq: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function articleSchema(g: Guide) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.description,
    dateModified: g.updated,
    datePublished: g.updated,
    inLanguage: "it-IT",
    mainEntityOfPage: absoluteUrl(`/guide/${g.slug}`),
    author: { "@id": `${siteUrl()}/#organization` },
    publisher: { "@id": `${siteUrl()}/#organization` },
    citation: g.sources.map((s) => s.url),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}
