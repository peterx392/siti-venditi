import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Termini di servizio",
  description: `Condizioni d'uso del sito e della demo di ${site.name}.`,
  alternates: { canonical: "/termini" },
};

export default function Termini() {
  return (
    <section className="section page-top">
      <div className="container article legal">
        <h1 className="h1">Termini di servizio</h1>
        <p className="notice small">
          Bozza da completare e far verificare da un professionista prima della pubblicazione definitiva.
        </p>
        <h2 className="h2-article">Il servizio</h2>
        <p>
          {site.name} è un servizio di {site.legal.company}. La demo gratuita mostra le funzionalità del prodotto su contenuti
          d&apos;esempio o caricati dall&apos;utente, con limiti di utilizzo giornalieri.
        </p>
        <h2 className="h2-article">Risultati generati con l&apos;intelligenza artificiale</h2>
        <p>
          I risultati sono prodotti con modelli di intelligenza artificiale e possono contenere errori. Vanno sempre verificati da
          una persona prima di essere usati per decisioni operative, commerciali o legali. {site.demo.disclaimer}
        </p>
        <h2 className="h2-article">Uso corretto</h2>
        <p>
          Non caricare dati di terzi senza averne il diritto, né contenuti illeciti. Non usare il servizio per attività automatizzate
          massive o per aggirare i limiti di utilizzo.
        </p>
        <h2 className="h2-article">Abbonamenti</h2>
        <p>
          Le condizioni economiche e i livelli di servizio dei piani a pagamento sono definiti nell&apos;offerta e nel contratto
          sottoscritto dal cliente.
        </p>
        <h2 className="h2-article">Contatti</h2>
        <p>
          Per qualsiasi domanda: <a href={`mailto:${site.legal.email}`}>{site.legal.email}</a>.
        </p>
      </div>
    </section>
  );
}
