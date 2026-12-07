import { Reveal } from "@/components/Reveal";
import { Head } from "@/components/Sv";
import { RoleQuiz } from "./RoleQuiz";

const deadlines = [
  { date: "11 febbraio 2025", text: "Il Regolamento (UE) 2025/40 entra in vigore." },
  {
    date: "12 agosto 2026",
    text: "Applicazione generale: dichiarazione di conformità e documentazione tecnica, limiti su PFAS negli imballaggi a contatto con alimenti e su metalli pesanti.",
    now: true,
  },
  { date: "3 dicembre 2026", text: "Il Consiglio dei ministri approva in esame preliminare lo schema di decreto italiano (legge 36/2026, art. 14): sistema sanzionatorio e Ministero dell'Ambiente autorità competente. Importi non ancora pubblicati." },
  { date: "12 febbraio 2027", text: "Termine per gli Stati membri per notificare alla Commissione il regime sanzionatorio." },
  { date: "12 agosto 2028", text: "Diventa obbligatoria l'etichettatura armonizzata per la raccolta differenziata." },
  { date: "Dal 2030", text: "Si applicano i criteri di progettazione per la riciclabilità e altri obblighi su riuso e riduzione." },
];

export function Extra() {
  return (
    <>
      <section id="scadenze" className="sv-section" aria-labelledby="scadenze-title">
        <div className="sv-wrap">
          <Head
            id="scadenze-title"
            label="Le date che contano"
            title="Il PPWR non è una scadenza sola"
            intro="Gli obblighi arrivano a scaglioni. Dichiaro tiene traccia delle date e ti avvisa quando una novità riguarda i tuoi articoli. Date verificate al 6 dicembre 2026."
          />
          <Reveal>
            <ol className="sv-rows sv-rows--dates">
              {deadlines.map((d) => (
                <li key={d.date} className={d.now ? "is-now" : ""}>
                  <span className="sv-rows-date">{d.date}</span>
                  <p className="sv-rows-text">{d.text}</p>
                  <span className="sv-rows-meta">{d.now ? <span className="sv-tag sv-tag--accent">In applicazione</span> : null}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="sv-section" style={{ paddingTop: 0 }} aria-labelledby="quiz-title">
        <div className="sv-wrap">
          <Reveal>
            <div className="sv-quiz" id="quiz">
              <div>
                <p className="sv-label" style={{ marginBottom: 16 }}>
                  Test in 30 secondi
                </p>
                <h2 id="quiz-title" className="sv-h2">
                  Sei &quot;fabbricante&quot; per il PPWR?
                </h2>
                <p className="sv-lead" style={{ marginTop: 24 }}>
                  Tre domande per capire, in prima approssimazione, se gli obblighi principali sono tuoi. Non sostituisce una verifica
                  professionale.
                </p>
              </div>
              <div className="sv-quiz-box">
                <RoleQuiz />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
