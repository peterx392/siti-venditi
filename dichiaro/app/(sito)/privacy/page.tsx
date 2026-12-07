import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Informativa privacy",
  description: `Come ${site.name} tratta i dati personali di chi visita il sito, usa la demo o ci contatta.`,
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  const { company, vat, address, email } = site.legal;
  return (
    <section className="section page-top">
      <div className="container article legal">
        <h1 className="h1">Informativa privacy</h1>
        <p className="notice small">
          Bozza da completare e far verificare da un professionista prima della pubblicazione definitiva.
        </p>
        <h2 className="h2-article">Titolare del trattamento</h2>
        <p>
          {company}, P.IVA {vat}, {address}. Contatto: <a href={`mailto:${email}`}>{email}</a>.
        </p>
        <h2 className="h2-article">Quali dati raccogliamo</h2>
        <ul>
          <li>Dati che ci invii con i moduli di contatto: nome, email, azienda, telefono, messaggio.</li>
          <li>Contenuti che carichi nella demo (testi, documenti, immagini), usati solo per generare il risultato richiesto.</li>
          <li>Un identificativo anonimo derivato dall&apos;indirizzo IP (hash), usato solo per limitare gli abusi della demo.</li>
        </ul>
        <h2 className="h2-article">Perché li trattiamo</h2>
        <ul>
          <li>Per rispondere alle tue richieste e inviarti un&apos;offerta (base giuridica: misure precontrattuali e consenso).</li>
          <li>Per far funzionare la demo e prevenirne l&apos;abuso (base giuridica: legittimo interesse).</li>
        </ul>
        <h2 className="h2-article">Fornitori che ci aiutano</h2>
        <p>
          Usiamo fornitori che agiscono come responsabili del trattamento: hosting del sito (Vercel), database (Supabase) e
          modelli di intelligenza artificiale (Anthropic) per elaborare i contenuti della demo. I contenuti caricati nella
          demo non vengono usati per addestrare modelli secondo le condizioni commerciali del fornitore AI.
        </p>
        <h2 className="h2-article">Per quanto tempo</h2>
        <p>
          I dati dei contatti per 24 mesi dall&apos;ultimo scambio, salvo contratto in corso. I dati tecnici della demo per 90
          giorni.
        </p>
        <h2 className="h2-article">I tuoi diritti</h2>
        <p>
          Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità e opposizione scrivendo a{" "}
          <a href={`mailto:${email}`}>{email}</a>. Puoi anche presentare reclamo al Garante per la protezione dei dati
          personali.
        </p>
        <h2 className="h2-article">Cookie</h2>
        <p>Il sito non usa cookie di profilazione né strumenti di tracciamento pubblicitario.</p>
        <p>
          Per contare le visite usiamo Vercel Web Analytics, che non usa cookie e non salva l&apos;indirizzo IP: raccoglie in
          forma aggregata la pagina vista, il sito di provenienza, il paese e il tipo di dispositivo, più due eventi anonimi
          (demo completata, richiesta di contatto inviata).
        </p>
      </div>
    </section>
  );
}
