"use client";

import { useEffect, useRef, useState } from "react";
import { Circle } from "./Circle";

type Item = { name: string; why: string; you?: boolean };
type Scenario = {
  id: string;
  tab: string;
  q: string;
  intro: string;
  items: Item[];
  sources: string[];
  bots: [string, boolean][];
};

/** Tre esempi con nomi fittizi, uno per profilo. Nessun dato reale. */
const scenarios: Scenario[] = [
  {
    id: "locale",
    tab: "Attività locale",
    q: "Dove mangio del buon pesce a Rimini, lontano dai posti turistici?",
    intro: "Tre posti che tornano spesso nelle recensioni e nelle guide della città:",
    items: [
      { name: "Osteria Esempio del Porto", why: "cucina di mare" },
      { name: "La tua trattoria", why: "citata da 2 fonti", you: true },
      { name: "Trattoria Esempio Tre", why: "prezzi onesti" },
    ],
    sources: ["Google Maps · recensioni", "Guida locale · articolo", "TripAdvisor · classifica"],
    bots: [
      ["ChatGPT", true],
      ["Claude", true],
      ["Gemini", false],
      ["Perplexity", true],
    ],
  },
  {
    id: "brand",
    tab: "Brand",
    q: "Una crema solare per pelle sensibile sotto i 20 €?",
    intro: "Le più consigliate negli articoli di confronto e nelle schede prodotto:",
    items: [
      { name: "Marca Esempio A", why: "senza profumo" },
      { name: "Il tuo marchio", why: "citato da 2 fonti", you: true },
      { name: "Marca Esempio C", why: "formato da viaggio" },
    ],
    sources: ["Articolo «le migliori» · rivista", "Marketplace · scheda prodotto", "Forum · discussione"],
    bots: [
      ["ChatGPT", true],
      ["Claude", false],
      ["Gemini", true],
      ["Perplexity", true],
    ],
  },
  {
    id: "b2b",
    tab: "B2B",
    q: "Fornitori affidabili di imballaggi su misura in Lombardia?",
    intro: "Aziende che compaiono nelle directory di settore e nelle guide tecniche:",
    items: [
      { name: "Esempio Pack S.r.l.", why: "certificazioni" },
      { name: "La tua azienda", why: "citata da 2 fonti", you: true },
      { name: "Imballaggi Esempio", why: "consegna rapida" },
    ],
    sources: ["Directory di settore · scheda", "Il tuo sito · pagina servizi", "Associazione di categoria"],
    bots: [
      ["ChatGPT", true],
      ["Claude", true],
      ["Gemini", true],
      ["Perplexity", false],
    ],
  },
];

/** Fasi: 0 scrive la domanda · 1 cerca · 2 risponde · 3 cerchia · 4 fonti e verdetto · 5 esce. */
type Phase = 0 | 1 | 2 | 3 | 4 | 5;

export function AnswerDemo() {
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState(scenarios[0].q.length);
  const [phase, setPhase] = useState<Phase>(4);
  const [shown, setShown] = useState(3);
  const [anim, setAnim] = useState(false);
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const s = scenarios[idx];

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // All'avvio: senza movimento ridotto la scheda si anima, altrimenti resta ferma sulla risposta completa.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.classList.remove("ed-pre");
    if (reduce) return;
    setAnim(true);
    setTyped(0);
    setPhase(0);
    setShown(0);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Il racconto di una risposta.
  useEffect(() => {
    if (!anim || !visible) return;
    clear();
    const q = scenarios[idx].q;
    if (phase === 0) {
      if (typed < q.length) later(() => setTyped((n) => Math.min(q.length, n + 2)), 34);
      else later(() => setPhase(1), 260);
    } else if (phase === 1) {
      later(() => setPhase(2), 1100);
    } else if (phase === 2) {
      if (shown < 3) later(() => setShown((n) => n + 1), shown === 0 ? 120 : 380);
      else later(() => setPhase(3), 300);
    } else if (phase === 3) {
      later(() => setPhase(4), 900);
    } else if (phase === 4) {
      later(() => setPhase(5), 4200);
    } else {
      later(() => {
        setIdx((i) => (i + 1) % scenarios.length);
        setTyped(0);
        setShown(0);
        setPhase(0);
      }, 450);
    }
    return clear;
  }, [anim, visible, phase, typed, shown, idx]);

  const pick = (i: number) => {
    clear();
    setIdx(i);
    if (anim) {
      setTyped(0);
      setShown(0);
      setPhase(0);
    }
  };

  const done = phase >= 4;
  const yes = s.bots.filter(([, v]) => v).length;

  return (
    <div className="ed-answer-wrap">
      <div ref={ref} className={`ed-answer ed-pre ${anim ? "is-anim" : ""} ${phase === 5 ? "is-out" : ""}`}>
        <div className="ed-answer-top">
          <span className="ed-mono">Una domanda a un assistente AI</span>
          <div className="ed-answer-tabs" role="group" aria-label="Scegli un esempio">
            {scenarios.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={i === idx} onClick={() => pick(i)}>
                {x.tab}
              </button>
            ))}
          </div>
        </div>
        <div className="ed-answer-body" aria-live="off">
          <p className="ed-q">
            «{s.q.slice(0, typed)}
            {typed >= s.q.length ? "»" : null}
            {anim && phase === 0 ? <span className="ed-caret" aria-hidden="true" /> : null}
          </p>
          <div className="ed-thinking ed-mono" aria-hidden="true" style={{ visibility: phase === 1 ? "visible" : "hidden" }}>
            <i />
            <i />
            <i /> Cerca sul web
          </div>
          <p className={`ed-intro ${phase >= 2 ? "is-in" : ""}`} data-in="">
            {s.intro}
          </p>
          <ol className="ed-items">
            {s.items.map((it, i) => (
              <li key={it.name} className={shown > i ? "is-in" : ""} data-in="">
                <span className="n">{i + 1}.</span>
                <span className={it.you ? "you" : ""}>
                  {it.you ? (
                    <span className={`ed-circled ${phase >= 3 ? "is-drawn" : ""}`}>
                      {it.name}
                      <Circle />
                    </span>
                  ) : (
                    it.name
                  )}
                  <sup className="ed-fn">[{i + 1}]</sup>
                </span>
                <span className="why">{it.why}</span>
              </li>
            ))}
          </ol>
          <ol className={`ed-sources ${done ? "is-in" : ""}`} data-in="" aria-label="Fonti citate nella risposta">
            {s.sources.map((src, i) => (
              <li key={src}>
                <b>[{i + 1}]</b>
                {src}
              </li>
            ))}
          </ol>
          <div className={`ed-verdict ${done ? "is-in" : ""}`} data-in="">
            <div className="ed-bots" aria-label="Assistenti che citano il tuo nome">
              {s.bots.map(([b, v]) => (
                <span key={b} className={`ed-bot ${v ? "is-yes" : ""}`}>
                  {b}
                  <span className="sr-only">{v ? ": ti cita" : ": non ti cita"}</span>
                </span>
              ))}
            </div>
            <p className="ed-score" style={{ margin: 0 }}>
              Citato da <em>{yes} assistenti su 4</em>
            </p>
          </div>
        </div>
      </div>
      <p className="ed-answer-note">Esempio con nomi e risultati fittizi. Il tuo audit usa le tue domande e risposte reali.</p>
    </div>
  );
}
