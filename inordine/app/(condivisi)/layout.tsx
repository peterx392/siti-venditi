import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/fragment-mono/400.css";
import { site } from "@/lib/site";
import "../site.css";
import "../bs.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Pagine che i clienti dei nostri abbonati ricevono via link (documenti dei prodotti): niente menu del sito né
 * inviti all'acquisto, solo una riga in fondo che dice con cosa è stata generata.
 */
export default function CondivisiLayout({ children }: { children: ReactNode }) {
  return (
    <div className="sv" data-product={site.product}>
      <main id="contenuto">{children}</main>
      <footer className="container narrow shared-foot">
        <p className="small muted">
          Pagina generata con <a href="/">{site.name}</a>. Non indicizzata dai motori di ricerca.
        </p>
      </footer>
    </div>
  );
}
