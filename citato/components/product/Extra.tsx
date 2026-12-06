import { Check } from "lucide-react";
import { Reveal } from "@/components/Reveal";

const profiles = [
  {
    name: "Attività locale",
    q: "«Dove mangio un buon sushi a Bergamo?»",
    checks: [
      "Scheda Google completa e coerente",
      "Numero, freschezza e risposte alle recensioni",
      "Presenza su portali e guide locali",
      "Orari, indirizzo e nome identici ovunque",
    ],
  },
  {
    name: "Brand ed e-commerce",
    q: "«Qual è la migliore crema solare per pelle sensibile sotto i 20 €?»",
    checks: [
      "Schede prodotto con dati strutturati e recensioni",
      "Presenza su marketplace e articoli \"i migliori…\"",
      "Video che rispondono alle domande dei clienti",
      "Confronti onesti con le alternative",
    ],
  },
  {
    name: "Azienda B2B",
    q: "«Fornitori affidabili di imballaggi industriali in Lombardia?»",
    checks: [
      "Pagine per categoria, città e settori serviti",
      "Directory di settore e associazioni",
      "Guide tecniche citabili, con dati",
      "Profilo LinkedIn e casi studio",
    ],
  },
];

export function Extra() {
  return (
    <section className="section" aria-labelledby="profili">
      <div className="container">
        <Reveal>
          <p className="eyebrow">Tre profili, tre strategie</p>
          <h2 id="profili" className="h2 narrow">
            Le AI non pescano dalle stesse fonti per tutti
          </h2>
          <p className="section-intro narrow">
            Per una pizzeria contano recensioni e mappe, per un brand marketplace e video, per un&apos;azienda B2B directory e guide
            tecniche. Citato cambia domande, controlli e azioni in base al tuo profilo.
          </p>
        </Reveal>
        <div className="profiles">
          {profiles.map((p, i) => (
            <Reveal key={p.name} delay={i * 80}>
              <div className="card profile">
                <p className="eyebrow" style={{ marginBottom: 0 }}>{p.name}</p>
                <p className="profile-q">{p.q}</p>
                <ul>
                  {p.checks.map((c) => (
                    <li key={c}>
                      <Check size={16} aria-hidden="true" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
