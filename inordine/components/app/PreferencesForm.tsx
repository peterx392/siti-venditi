"use client";

import { Copy, KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function PreferencesForm({ pro, minutes, inboundUrl }: { pro: boolean; minutes: number; inboundUrl: string | null }) {
  const router = useRouter();
  const [m, setM] = useState(minutes);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  async function patch(body: object) {
    await fetch("/api/app/preferenze", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    router.refresh();
  }

  return (
    <div className="stack-sm">
      {pro ? (
        <>
          <p className="small muted">
            Gli ordini che arrivano a questo indirizzo web vengono letti da soli e finiscono in &quot;Da verificare&quot;. Collegalo a un servizio di
            inoltro email (per esempio Postmark Inbound) e imposta una regola che inoltra le email degli ordini.
          </p>
          {inboundUrl ? (
            <div className="copy-box">
              <code className="small" style={{ wordBreak: "break-all" }}>{inboundUrl}</code>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard.writeText(inboundUrl); setCopied(true); }}>
                <Copy size={16} aria-hidden="true" /> {copied ? "Copiato" : "Copia"}
              </button>
            </div>
          ) : null}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => patch({ newInboundKey: true })}>
            <KeyRound size={16} aria-hidden="true" /> {inboundUrl ? "Rigenera la chiave" : "Crea l'indirizzo di inoltro"}
          </button>
        </>
      ) : (
        <p className="small muted">L&apos;inoltro automatico delle email è incluso nel piano Pro. Con Start incolli il testo o carichi il file.</p>
      )}
      <form
        className="stack-sm mt-24"
        onSubmit={async (e) => {
          e.preventDefault();
          await patch({ minutes: m });
          setSaved(true);
        }}
      >
        <label className="field">
          Minuti per inserire a mano un ordine
          <input type="number" min={1} max={119} value={m} onChange={(e) => { setM(Number(e.target.value)); setSaved(false); }} />
          <span className="field-hint">Serve solo a stimare il tempo risparmiato nella panoramica.</span>
        </label>
        <button className="btn btn-secondary btn-sm">{saved ? "Salvato" : "Salva"}</button>
      </form>
    </div>
  );
}
