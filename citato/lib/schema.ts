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

export function softwareSchema() {
  const offers = site.pricing.plans
    .map((p) => ({ name: p.name, price: p.price.replace(/[^\d,.]/g, "").replace(",", ".") }))
    .filter((o) => o.price && !Number.isNaN(Number(o.price)))
    .map((o) => ({
      "@type": "Offer",
      name: o.name,
      price: o.price,
      priceCurrency: "EUR",
      url: absoluteUrl("/#prezzi"),
    }));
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
