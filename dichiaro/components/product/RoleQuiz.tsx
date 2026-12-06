"use client";

import Link from "next/link";
import { useState } from "react";

type Answer = "si" | "no" | null;

const questions = [
  { id: "produce", text: "Produci imballaggi o prodotti che vendi già imballati?" },
  { id: "marchio", text: "Sugli imballaggi che compri compare il tuo nome o marchio commerciale?" },
  { id: "estero", text: "Compri imballaggi o prodotti imballati da fornitori fuori dall'UE?" },
] as const;

function verdict(a: Record<string, Answer>) {
  if (a.produce === "si" || a.marchio === "si") {
    return {
      title: "Con buona probabilità sei fabbricante.",
      text: "Prima di immettere gli imballaggi sul mercato ti servono la valutazione di conformità, la documentazione tecnica e la dichiarazione UE di conformità, da conservare 5 anni (10 se riutilizzabili). I tuoi fornitori devono darti le informazioni necessarie.",
    };
  }
  if (a.estero === "si") {
    return {
      title: "Potresti avere obblighi da importatore.",
      text: "Prima di immettere gli imballaggi sul mercato devi verificare che il fabbricante abbia redatto dichiarazione e documentazione tecnica e conservarne copia per le autorità.",
    };
  }
  return {
    title: "Probabilmente sei distributore.",
    text: "Non redigi la dichiarazione, ma devi verificare che gli imballaggi che vendi siano accompagnati dalla documentazione richiesta e poterla fornire ai clienti. Un fascicolo per articolo ti rende la vita più semplice.",
  };
}

export function RoleQuiz() {
  const [answers, setAnswers] = useState<Record<string, Answer>>({ produce: null, marchio: null, estero: null });
  const done = Object.values(answers).every((v) => v !== null);
  const v = done ? verdict(answers) : null;

  return (
    <div>
      {questions.map((q) => (
        <div key={q.id} className="quiz-q">
          <p>{q.text}</p>
          <div className="segmented" role="group" aria-label={q.text}>
            {(["si", "no"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={answers[q.id] === opt}
                onClick={() => setAnswers((s) => ({ ...s, [q.id]: opt }))}
              >
                {opt === "si" ? "Sì" : "No"}
              </button>
            ))}
          </div>
        </div>
      ))}
      {v && (
        <div className="quiz-result" role="status">
          <p className="strong">{v.title}</p>
          <p className="small muted">{v.text}</p>
          <Link href="/guide/fabbricante-ppwr-chi-marchia-imballaggio" className="small">
            Leggi la guida completa
          </Link>
        </div>
      )}
    </div>
  );
}
