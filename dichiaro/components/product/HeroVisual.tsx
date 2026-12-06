import { CircleCheck, FileCheck2, Info, QrCode } from "lucide-react";

const items = [
  { icon: FileCheck2, label: "Dichiarazione UE di conformità del fornitore", meta: "PDF · rev. 09/2026", badge: ["badge-ok", "presente"] },
  { icon: CircleCheck, label: "Documentazione tecnica di supporto", meta: "All. VII", badge: ["badge-ok", "presente"] },
  { icon: CircleCheck, label: "Componenti: cartone, amido, inchiostri", meta: "3 su 3", badge: ["badge-ok", "completi"] },
  { icon: Info, label: "Logo del cliente stampato: il cliente è fabbricante", meta: "checklist inviata", badge: ["badge-neutral", "nota"] },
];

/** La scheda catalografica: codice come numero d'inventario, righe di campi, il vuoto dichiarato (contratto §2). */
export function HeroVisual() {
  return (
    <div className="fsc" role="img" aria-label="Esempio di fascicolo PPWR per l'articolo SCT-6040: quattro voci in ordine e un documento da chiedere al fornitore">
      <div className="fsc-sheet" aria-hidden="true" />
      <div className="fsc-sheet" aria-hidden="true" />
      <div className="fsc-main" aria-hidden="true">
        <span className="fsc-tab">SCT-6040</span>
        <p className="fsc-kicker">Fascicolo PPWR · verificato il 6 dic 2026</p>
        <p className="fsc-title">Scatola in cartone doppia onda 60×40×40, stampa personalizzata</p>
        <p className="fsc-kicker">Fornitore: Cartotecnica Esempio · conservare fino al 2031</p>
        <ul className="fsc-list">
          {items.map(({ icon: I, label, meta, badge }) => (
            <li key={label}>
              <I size={18} />
              <span>
                {label}
                <span className="fsc-meta">{meta}</span>
              </span>
              <span className={`badge ${badge[0]}`}>{badge[1]}</span>
            </li>
          ))}
          <li className="fsc-gap">
            <span className="fsc-gap-dot" />
            <span>
              Dati su sostanze e metalli pesanti
              <span className="fsc-meta">da chiedere a: Cartotecnica Esempio</span>
            </span>
            <span className="badge badge-gap">da chiedere</span>
          </li>
        </ul>
        <div className="fsc-foot">
          <span className="muted">4 voci in ordine · 1 da chiedere</span>
          <span className="fsc-qr">
            <QrCode size={18} /> Link per il cliente
          </span>
        </div>
      </div>
    </div>
  );
}
