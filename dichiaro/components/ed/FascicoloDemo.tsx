"use client";

import { Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Un articolo d'esempio con dati fittizi: la scheda del fornitore diventa voci del fascicolo. */
const fields: [string, string][] = [
  ["Articolo", "SCT-6040 · Scatola 60×40×40"],
  ["Materiale", "cartone doppia onda"],
  ["Componenti", "3 (cartone, colla, inchiostri)"],
  ["Contatto con alimenti", "no"],
  ["Fornitore", "Cartotecnica Esempio"],
];

type State = "ok" | "todo" | "none";
const checks: { label: string; final: State }[] = [
  { label: "Dichiarazione del fornitore", final: "ok" },
  { label: "Documentazione tecnica", final: "ok" },
  { label: "Materiali e componenti", final: "ok" },
  { label: "Contatto con alimenti", final: "ok" },
  { label: "Sostanze e metalli pesanti", final: "todo" },
];
const LABEL: Record<State, string> = { ok: "Presente", todo: "Da chiedere", none: "—" };

function Tick() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path pathLength={1} d="M2.2 6.3 4.8 8.8 9.9 3.4" />
    </svg>
  );
}

/**
 * Fasi: 0 la scheda arriva · 1 lettura (scansione e campi evidenziati) · 2 il fascicolo si compila voce per voce
 * · 3 richiesta al fornitore pronta · 4 pausa e ricomincia. Senza movimento resta ferma sul risultato finale.
 */
export function FascicoloDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [anim, setAnim] = useState(false);
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState(3);
  const [hit, setHit] = useState(fields.length);
  const [done, setDone] = useState(checks.length);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove("dx-pre");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAnim(true);
    setPhase(0);
    setHit(0);
    setDone(0);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!anim || !visible) return;
    clear();
    if (phase === 0) later(() => setPhase(1), 700);
    else if (phase === 1) {
      if (hit < fields.length) later(() => setHit((n) => n + 1), hit === 0 ? 350 : 330);
      else later(() => setPhase(2), 500);
    } else if (phase === 2) {
      if (done < checks.length) later(() => setDone((n) => n + 1), done === 0 ? 650 : 520);
      else later(() => setPhase(3), 500);
    } else if (phase === 3) later(() => setPhase(4), 4200);
    else
      later(() => {
        setHit(0);
        setDone(0);
        setPhase(0);
      }, 600);
    return clear;
  }, [anim, visible, phase, hit, done]);

  const stateOf = (i: number): State => (i < done ? checks[i].final : "none");
  const present = checks.filter((c, i) => i < done && c.final === "ok").length;

  return (
    <div>
      <div
        ref={ref}
        className={`dx-demo dx-pre ${anim ? "is-anim" : ""} ${anim && phase === 1 ? "is-scan" : ""}`}
        role="img"
        aria-label="Esempio con dati fittizi: la scheda tecnica di una scatola diventa un fascicolo con quattro voci presenti e una da chiedere al fornitore."
      >
        <div className="dx-sheet" aria-hidden="true" style={{ opacity: anim && phase === 4 ? 0.4 : 1, transition: "opacity 500ms" }}>
          <div className="dx-sheet-top dx-mono">
            <span>scheda_SCT6040_v3.pdf</span>
            <span>pag. 1/2</span>
          </div>
          <h3>Scheda tecnica di prodotto</h3>
          <div className="dx-lines">
            <i style={{ width: "92%" }} />
            <i style={{ width: "74%" }} />
          </div>
          <ul className="dx-fields">
            {fields.map(([k, v], i) => (
              <li key={k} className={`${i < hit ? "is-read" : ""} ${anim && i === hit - 1 && phase === 1 ? "is-hit" : ""}`}>
                <span>{k}</span>
                <span>{v}</span>
              </li>
            ))}
          </ul>
          <span className="dx-scan" />
        </div>

        <div className={`dx-folder ${anim && (phase < 2 || phase === 4) ? "is-away" : ""}`} data-tab="SCT-6040" aria-hidden="true">
          <div className="dx-folder-head">
            <h3>Fascicolo dell&apos;articolo</h3>
            <span className="dx-count">
              {present} di {checks.length} voci a posto
            </span>
          </div>
          <ul className="dx-checks">
            {checks.map((c, i) => {
              const st = stateOf(i);
              return (
                <li key={c.label} className={st === "ok" ? "is-ok" : st === "todo" ? "is-todo" : ""}>
                  <span className="dx-box">
                    <Tick />
                  </span>
                  <span>{c.label}</span>
                  <span className="dx-state">{LABEL[st]}</span>
                </li>
              );
            })}
          </ul>
          <div className={`dx-request ${anim && phase < 3 ? "is-away" : ""}`}>
            <Mail size={18} aria-hidden="true" />
            <span>
              Richiesta a Cartotecnica Esempio pronta da inviare
              <small>Sollecito automatico tra 7 giorni</small>
            </span>
          </div>
        </div>
      </div>
      <p className="dx-demo-note">
        Esempio con dati fittizi. Dichiaro organizza i documenti e segnala cosa manca: non certifica la conformità.
      </p>
    </div>
  );
}
