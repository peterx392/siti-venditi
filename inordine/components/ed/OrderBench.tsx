"use client";

import { useEffect, useRef, useState } from "react";

/** Un ordine d'esempio, con nomi, codici e quantità fittizi. */
const mail = [
  "120 rotoli del solito nastro trasparente (quello largo 48)",
  "2 cartoni di film estensibile manuale, il solito da 23",
  "10 scatole di guanti nitrile tg L",
  "200 scatole 60x40x40 doppia onda",
];

const rows = [
  { src: "solito nastro trasparente, largo 48", code: "NST-4850", qty: "120", um: "RT", ok: true },
  { src: "film estensibile manuale da 23", code: "FLM-2350", qty: "2", um: "CT", ok: true },
  { src: "guanti nitrile tg L", code: "GNT-NIT-L", qty: "10", um: "CF", ok: false, alt: "alternativa: GNT-NIT-M" },
  { src: "scatole 60x40x40 doppia onda", code: "SCT-6040", qty: "200", um: "PZ", ok: true },
];

const GLYPHS = "ABCDEFGHKLMNPRSTVXZ0123456789-";

/** Il codice articolo che si "abbina": le lettere girano e si fermano una alla volta sul codice giusto. */
function Code({ value, run }: { value: string; run: boolean }) {
  const [text, setText] = useState(value);
  useEffect(() => {
    if (!run) {
      setText(value);
      return;
    }
    let frame = 0;
    const total = 14;
    const id = window.setInterval(() => {
      frame++;
      const fixed = Math.floor((frame / total) * value.length);
      setText(
        value
          .split("")
          .map((ch, i) => (i < fixed || ch === "-" ? ch : GLYPHS[(i * 7 + frame * 3) % GLYPHS.length]))
          .join(""),
      );
      if (frame >= total) {
        setText(value);
        window.clearInterval(id);
      }
    }, 30);
    return () => {
      window.clearInterval(id);
      setText(value);
    };
  }, [run, value]);
  return <>{text}</>;
}

/** Fasi: lettura delle righe 0..3 (step 0..7) · 8 riepilogo · 9 pressione · 10 confermato · 11 uscita. */
export function OrderBench() {
  const [step, setStep] = useState(10);
  const [anim, setAnim] = useState(false);
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove("io-pre");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAnim(true);
    setStep(0);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!anim || !visible) return;
    const wait = step < 8 ? (step % 2 === 0 ? 700 : 520) : step === 8 ? 1000 : step === 9 ? 220 : step === 10 ? 3800 : 450;
    const t = window.setTimeout(() => setStep((s) => (s >= 11 ? 0 : s + 1)), step === 0 ? 900 : wait);
    return () => window.clearTimeout(t);
  }, [anim, visible, step]);

  // Riga i: si legge allo step 2i, entra nella distinta allo step 2i+1.
  const reading = (i: number) => anim && step === 2 * i;
  const read = (i: number) => !anim || step > 2 * i;
  const shown = (i: number) => !anim || step >= 2 * i + 1;
  const summary = !anim || step >= 8;
  const done = !anim || step >= 10;

  return (
    <div className="io-bench-wrap">
      <div ref={ref} className={`io-bench io-pre ${anim ? "is-anim" : ""} ${step === 11 ? "is-out" : ""}`}>
        <div className="io-pane">
          <div className="io-pane-top io-mono">
            <span>
              <b>Casella ordini</b> · 1 nuovo
            </span>
            <span>Email</span>
          </div>
          <div className="io-mail io-pane-body">
            <p className="io-mail-h">
              Da: <strong>Ufficio acquisti · Officine Demo</strong>
              <br />
              Oggetto: ordine sett. 50 · urgente per venerdì
            </p>
            <p>Buongiorno Marco, come da accordi vi chiedo:</p>
            <ul>
              {mail.map((m, i) => (
                <li key={m} className={reading(i) ? "is-reading" : read(i) ? "is-read" : ""}>
                  – {m}
                </li>
              ))}
            </ul>
            <p>Grazie, Paola</p>
          </div>
        </div>
        <div className="io-pane">
          <div className="io-pane-top io-mono">
            <span>
              <b>Bozza d&apos;ordine</b> · Officine Demo S.r.l.
            </span>
            <span>Consegna: venerdì</span>
          </div>
          <div className="io-pane-body" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <table className="io-table">
              <thead>
                <tr>
                  <th scope="col">Riga del cliente</th>
                  <th scope="col">Codice</th>
                  <th scope="col" className="r">
                    Q.tà
                  </th>
                  <th scope="col">UM</th>
                  <th scope="col">Stato</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.code} data-in="" className={`${shown(i) ? "is-in" : ""} ${r.ok ? "" : "is-doubt"}`}>
                    <td>
                      <span className="src">{r.src}</span>
                      {r.alt ? <span className="alt">{r.alt}</span> : null}
                    </td>
                    <td className="code">
                      <Code value={r.code} run={anim && step === 2 * i + 1} />
                    </td>
                    <td className="qty r">{r.qty}</td>
                    <td className="um">{r.um}</td>
                    <td>
                      <span className={`io-state ${r.ok ? "ok" : "check"}`}>{r.ok ? "sicuro" : "verifica"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={`io-bench-foot ${summary ? "is-in" : ""}`} data-in="">
              <span className="io-mono">4 righe · 3 sicure · 1 da verificare</span>
              <span className={`io-confirm ${done ? "is-done" : ""} ${anim && step === 9 ? "is-press" : ""}`} aria-hidden="true">
                {done ? "✓ Confermato · ordine_0412.xml" : "Conferma ordine"}
              </span>
            </div>
          </div>
        </div>
      </div>
      <p className="io-bench-note">Esempio con cliente, codici e quantità fittizi. Nel prodotto ogni ordine passa sempre da una conferma umana.</p>
    </div>
  );
}
