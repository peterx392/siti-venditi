import { Reveal } from "@/components/Reveal";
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
    <section id="scadenze" className="section" aria-labelledby="scadenze-title">
      <div className="container extra-grid">
        <Reveal>
          <p className="eyebrow">Le date che contano</p>
          <h2 id="scadenze-title" className="h2">Il PPWR non è una scadenza sola</h2>
          <p className="muted">
            Gli obblighi arrivano a scaglioni. Dichiaro tiene traccia delle date e ti avvisa quando una novità riguarda i tuoi
            articoli. Date verificate al 6 dicembre 2026 sulle fonti ufficiali e di settore citate nelle guide.
          </p>
          <ol className="timeline">
            {deadlines.map((d) => (
              <li key={d.date} className={d.now ? "is-now" : ""}>
                <span className="timeline-date">{d.date}</span>
                <p>{d.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal delay={100}>
          <div className="card" id="quiz">
            <p className="eyebrow">Test in 30 secondi</p>
            <h3 className="h2" style={{ fontSize: "var(--text-xl)" }}>
              Sei &quot;fabbricante&quot; per il PPWR?
            </h3>
            <p className="muted small">
              Tre domande per capire, in prima approssimazione, se gli obblighi principali sono tuoi. Non sostituisce una verifica
              professionale.
            </p>
            <RoleQuiz />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
