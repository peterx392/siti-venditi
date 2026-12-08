import { ClipboardCheck, FileSearch, FolderOpen, LayoutDashboard, Send, Settings, type LucideIcon } from "lucide-react";

export type AppPlan = {
  id: string;
  name: string;
  cents: number;
  priceLabel: string;
  summary: string;
  bullets: string[];
  recommended?: string;
  /** Limiti mensili (si azzerano il 1° del mese). */
  limits: Record<string, number>;
  /** Limiti di quantità totale. */
  caps: { articles: number; share: boolean };
};

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const appConfig = {
  product: "dichiaro",
  meter: "analyses",
  limitLabels: { analyses: "Schede analizzate" } as Record<string, string>,
  plans: [
    {
      id: "distributore",
      name: "Distributore",
      cents: 14900,
      priceLabel: "149 €",
      summary: "Per mettere in ordine il catalogo imballaggi.",
      bullets: ["Fino a 300 articoli", "150 schede analizzate al mese", "Checklist PPWR per articolo", "Richieste ai fornitori tracciate"],
      limits: { analyses: 150 },
      caps: { articles: 300, share: false },
    },
    {
      id: "distributore-pro",
      name: "Distributore Pro",
      cents: 34900,
      priceLabel: "349 €",
      summary: "Per cataloghi grandi e clienti che chiedono i documenti.",
      bullets: ["Fino a 2.000 articoli", "600 schede analizzate al mese", "Un link per cliente con tutti i suoi imballaggi", "Tutto il piano Distributore"],
      recommended: "Consigliato per cataloghi grandi",
      limits: { analyses: 600 },
      caps: { articles: 2000, share: true },
    },
  ] as AppPlan[],
  nav: [
    { href: "/app", label: "Panoramica", icon: LayoutDashboard },
    { href: "/app/articoli", label: "Articoli", icon: FolderOpen },
    { href: "/app/analizza", label: "Analizza le schede", icon: FileSearch },
    { href: "/app/fornitori", label: "Fornitori e richieste", icon: Send },
    { href: "/app/resoconto", label: "Stato dell'archivio", icon: ClipboardCheck },
    { href: "/app/impostazioni", label: "Impostazioni", icon: Settings },
  ] as NavItem[],
};
