import { BookOpen, ChartColumn, FileCheck2, Inbox, LayoutDashboard, ListChecks, Settings, Users, type LucideIcon } from "lucide-react";

export type AppPlan = {
  id: string;
  name: string;
  cents: number;
  priceLabel: string;
  summary: string;
  bullets: string[];
  recommended?: string;
  limits: Record<string, number>;
};

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const appConfig = {
  product: "inordine",
  meter: "orders",
  limitLabels: { orders: "Ordini letti" } as Record<string, string>,
  plans: [
    {
      id: "start",
      name: "Start",
      cents: 14900,
      priceLabel: "149 €",
      summary: "Per chi riceve qualche ordine al giorno.",
      bullets: ["300 ordini letti al mese", "Catalogo fino a 5.000 articoli", "Memoria per cliente", "Certificazioni ai clienti in un clic", "Export CSV e Easyfatt"],
      limits: { orders: 300 },
    },
    {
      id: "pro",
      name: "Pro",
      cents: 29900,
      priceLabel: "299 €",
      summary: "Per uffici ordini con centinaia di clienti.",
      bullets: ["1.000 ordini letti al mese", "Indirizzo email di inoltro", "Memoria per cliente", "Certificazioni ai clienti in un clic", "Export CSV e Easyfatt", "Supporto prioritario"],
      recommended: "Per uffici ordini strutturati",
      limits: { orders: 1000 },
    },
  ] as AppPlan[],
  nav: [
    { href: "/app", label: "Panoramica", icon: LayoutDashboard },
    { href: "/app/nuovo", label: "Nuovo ordine", icon: Inbox },
    { href: "/app/ordini", label: "Ordini", icon: ListChecks },
    { href: "/app/clienti", label: "Clienti", icon: Users },
    { href: "/app/documenti", label: "Fornitori e documenti", icon: FileCheck2 },
    { href: "/app/catalogo", label: "Catalogo", icon: BookOpen },
    { href: "/app/resoconto", label: "Resoconto del mese", icon: ChartColumn },
    { href: "/app/impostazioni", label: "Impostazioni", icon: Settings },
  ] as NavItem[],
};
