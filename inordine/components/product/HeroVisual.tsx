import { Check } from "lucide-react";
import type { CSSProperties } from "react";

const rows = [
  { code: "NST-4850", desc: "Nastro PP trasparente 48 mm × 66 m", qty: "120", ok: true },
  { code: "FLM-2350", desc: "Film estensibile manuale 23 µ, h 500", qty: "2", ok: true },
  { code: "GNT-NIT-L", desc: "Guanti nitrile monouso tg. L, conf. 100", qty: "10", ok: false },
  { code: "SCT-6040", desc: "Scatola cartone doppia onda 60×40×40", qty: "200", ok: true },
];

/** Gesto firma: le righe si allineano, i codici si abbinano, compare il visto (contratto §6). */
export function HeroVisual() {
  return (
    <div className="mod" role="img" aria-label="Esempio: un'email d'ordine scritta dal cliente diventa un modulo con quattro righe e codici articolo, confermato da un operatore">
      <div className="mod-mail" aria-hidden="true">
        <div className="mod-meta">
          <span>acquisti@officine-demo.it</span>
          <span>08:12</span>
        </div>
        <p className="strong">Ordine sett. 50</p>
        <p>
          Ci servono <mark>120 rotoli del solito nastro trasparente</mark>, <mark>2 cartoni di film</mark> (quello da 23),{" "}
          <mark>10 scatole di guanti nitrile L</mark> e <mark>200 scatole 60×40×40</mark>. Entro venerdì.
        </p>
      </div>
      <div className="mod-sheet" aria-hidden="true">
        <div className="mod-title">
          <strong>Ordine cliente · Officine Demo</strong>
          <span className="colhead">Consegna 13/12</span>
        </div>
        <div className="mod-row mod-cols colhead">
          <span>N°</span>
          <span>Codice</span>
          <span>Descrizione</span>
          <span style={{ textAlign: "right" }}>Q.tà</span>
          <span>Stato</span>
        </div>
        {rows.map((r, i) => (
          <div key={r.code} className="mod-row" style={{ "--i": i } as CSSProperties}>
            <span className="mod-n">{String(i + 1).padStart(2, "0")}</span>
            <span className="mod-code">
              <span className="code-wait">———</span>
              <span className="code-ok">{r.code}</span>
            </span>
            <span>{r.desc}</span>
            <span className="mod-qty">{r.qty}</span>
            <span className={`badge ${r.ok ? "badge-ok" : "badge-warn"}`}>{r.ok ? "sicuro" : "verifica"}</span>
          </div>
        ))}
        <div className="mod-foot">
          <span className="mono">4 righe · 1 da verificare · → Easyfatt</span>
          <span className="visto">
            <Check size={16} strokeWidth={2.2} /> Visto · M.R. 08:14
          </span>
        </div>
      </div>
    </div>
  );
}
