export type Plan = {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
  /** Etichetta del piano in evidenza. Solo affermazioni vere: niente "il più scelto" senza dati. */
  badge?: string;
  /** Nome della variabile d'ambiente con il link di pagamento Stripe (opzionale). */
  checkoutEnv?: string;
};

export type Faq = { q: string; a: string };

export type Step = { title: string; text: string };

export type Feature = { icon: string; title: string; text: string };

export type SiteConfig = {
  /** Chiave del prodotto, usata nel database (tabella leads.product). */
  product: string;
  name: string;
  domain: string;
  tagline: string;
  description: string;
  /** Descrizione breve per i risultati di ricerca (meta description, massimo ~155 caratteri). */
  metaDescription: string;
  keywords: string[];
  locale: "it_IT";
  /** Pagine proprie del sito da aggiungere a menu e footer (oltre a quelle comuni). */
  extraNav?: { href: string; label: string }[];
  /** Etichette dei pulsanti dell'header: al massimo due CTA coerenti in tutto il sito. */
  header: { cta: string; ctaHref: string; secondary: string };
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    proof: string[];
  };
  problem: { title: string; intro: string; points: { value: string; label: string }[] };
  steps: { title: string; intro: string; items: Step[] };
  features: { title: string; intro: string; items: Feature[] };
  pricing: { title: string; intro: string; note: string; plans: Plan[] };
  faq: Faq[];
  finalCta: { title: string; text: string };
  demo: { title: string; metaDescription?: string; intro: string; disclaimer: string };
  contact: { title: string; intro: string; topics: string[] };
  legal: {
    company: string;
    vat: string;
    address: string;
    email: string;
  };
  /** Testo sintetico per llms.txt e per i dati strutturati. */
  llmsSummary: string;
  category: string;
};

export type GuideSection = { heading: string; body: string[]; list?: string[] };

export type Guide = {
  slug: string;
  title: string;
  /** Titolo breve per il tag <title> (la pagina mostra comunque `title`): resta sotto i 60 caratteri con il nome del sito. */
  seoTitle?: string;
  description: string;
  updated: string;
  readingMinutes: number;
  answer: string;
  takeaways: string[];
  sections: GuideSection[];
  faq: Faq[];
  sources: { title: string; url: string }[];
};
