import { LayoutDashboard, ListChecks, MessageCircleQuestion, Radar, Settings, Sparkles, Store, type LucideIcon } from "lucide-react";

export type AppPlan = {
  id: string;
  name: string;
  cents: number;
  priceLabel: string;
  summary: string;
  bullets: string[];
  recommended?: string;
  /** Limiti mensili. */
  limits: Record<string, number>;
  caps: { questions: number };
};

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const appConfig = {
  product: "citato",
  meter: "runs",
  limitLabels: { runs: "Controlli manuali" } as Record<string, string>,
  plans: [
    {
      id: "locale",
      name: "Locale",
      cents: 2900,
      priceLabel: "29 €",
      summary: "Per ristoranti, negozi, studi e professionisti.",
      bullets: ["15 domande monitorate", "Controllo automatico ogni mese", "2 controlli manuali al mese", "Piano d'azione in italiano", "Kit visibilità: Google, recensioni, social e sito"],
      recommended: "Per attività locali",
      limits: { runs: 2 },
      caps: { questions: 15 },
    },
    {
      id: "brand",
      name: "Brand",
      cents: 7900,
      priceLabel: "79 €",
      summary: "Per marchi ed e-commerce.",
      bullets: ["40 domande monitorate", "Concorrenti e fonti citate", "4 controlli manuali al mese", "Controllo tecnico del sito", "Kit visibilità: Google, recensioni, social e sito"],
      limits: { runs: 4 },
      caps: { questions: 40 },
    },
    {
      id: "b2b-pro",
      name: "B2B Pro",
      cents: 19900,
      priceLabel: "199 €",
      summary: "Per aziende che vendono ad altre aziende.",
      bullets: ["100 domande monitorate", "Analisi delle fonti di settore", "8 controlli manuali al mese", "Report stampabile per la direzione", "Kit visibilità: Google, recensioni, social e sito"],
      limits: { runs: 8 },
      caps: { questions: 100 },
    },
  ] as AppPlan[],
  nav: [
    { href: "/app", label: "Panoramica", icon: LayoutDashboard },
    { href: "/app/controlli", label: "Controlli", icon: Radar },
    { href: "/app/domande", label: "Domande", icon: MessageCircleQuestion },
    { href: "/app/azioni", label: "Piano d'azione", icon: ListChecks },
    { href: "/app/kit", label: "Kit visibilità", icon: Sparkles },
    { href: "/app/profilo", label: "La tua attività", icon: Store },
    { href: "/app/impostazioni", label: "Impostazioni", icon: Settings },
  ] as NavItem[],
};
