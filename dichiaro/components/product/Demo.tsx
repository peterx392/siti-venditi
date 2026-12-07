"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, Check, Copy, FileSearch, LoaderCircle, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FilePicker, type PickedFile } from "@/components/FilePicker";
import { sampleSheet } from "@/lib/ppwr";

type Check = { titolo: string; stato: "presente" | "da_verificare" | "mancante"; dettaglio: string; riferimento: string | null };
type Result = {
  imballaggio: { nome: string; codice: string | null; fornitore: string | null; uso: string };
  componenti: { nome: string; materiale: string; note: string }[];
  ruolo: { fabbricante: string; tu: string; spiegazione: string };
  verifiche: Check[];
  dati_mancanti: string[];
  conservazione: string;
  email_fornitore: { oggetto: string; testo: string };
  prossimi_passi: string[];
};

const stateBadge: Record<Check["stato"], [string, string]> = {
  presente: ["badge-ok", "presente"],
  da_verificare: ["badge-warn", "da verificare"],
  mancante: ["badge-err", "mancante"],
};

const choices = {
  ruolo: ["Distributore", "Fabbricante", "Importatore", "Non lo so"],
  marchio_cliente: ["Sì", "No"],
  contatto_alimenti: ["Sì", "No"],
  riutilizzabile: ["Sì", "No"],
} as const;

const labels: Record<keyof typeof choices, string> = {
  ruolo: "Il tuo ruolo",
  marchio_cliente: "C'è il marchio di un cliente sull'imballaggio?",
  contatto_alimenti: "Va a contatto con alimenti?",
  riutilizzabile: "È riutilizzabile?",
};

export function Demo() {
  const [text, setText] = useState(sampleSheet);
  const [file, setFile] = useState<PickedFile | null>(null);
  const [answers, setAnswers] = useState<Record<keyof typeof choices, string>>({
    ruolo: "Distributore",
    marchio_cliente: "Sì",
    contatto_alimenti: "No",
    riutilizzabile: "No",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  async function run() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, answers, file: file ? { name: file.name, type: file.type, data: file.data } : null }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Analisi non riuscita");
      setResult(json);
      track("demo_completata");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analisi non riuscita");
    } finally {
      setLoading(false);
    }
  }

  async function copyEmail() {
    if (!result) return;
    await navigator.clipboard.writeText(`Oggetto: ${result.email_fornitore.oggetto}\n\n${result.email_fornitore.testo}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const counts = result
    ? {
        ok: result.verifiche.filter((v) => v.stato === "presente").length,
        tot: result.verifiche.length,
      }
    : null;

  return (
    <div className="demo-grid">
      <div className="panel">
        <div className="panel-title">
          <h2>1 · La scheda tecnica</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(sampleSheet)}>
            Usa l&apos;esempio
          </button>
        </div>
        <label className="field">
          <span>Testo della scheda</span>
          <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder="Incolla qui la scheda tecnica…" />
        </label>
        <div className="mt-32">
          <FilePicker value={file} onChange={setFile} hint="PDF o foto della scheda · max 3,5 MB" />
        </div>
        <div className="mt-32">
          {(Object.keys(choices) as (keyof typeof choices)[]).map((k) => (
            <div key={k} className="quiz-q">
              <p className="small">{labels[k]}</p>
              <div className="segmented" role="group" aria-label={labels[k]}>
                {choices[k].map((opt) => (
                  <button key={opt} type="button" aria-pressed={answers[k] === opt} onClick={() => setAnswers((s) => ({ ...s, [k]: opt }))}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-primary btn-block mt-32" onClick={run} disabled={loading || (!text.trim() && !file)}>
          {loading ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <FileSearch size={18} aria-hidden="true" />}
          {loading ? "Sto leggendo la scheda…" : "Analizza per il PPWR"}
        </button>
      </div>

      <div className="panel" aria-live="polite">
        <div className="panel-title">
          <h2>2 · Il fascicolo dell&apos;articolo</h2>
          {counts && (
            <span className="badge badge-neutral tabular">
              {counts.ok}/{counts.tot} punti coperti
            </span>
          )}
        </div>

        {!result && !loading && !error && (
          <div className="fsc-main fsc-empty" style={{ boxShadow: "none" }}>
            <span className="fsc-tab">CODICE</span>
            <p className="fsc-kicker">Fascicolo PPWR · in attesa della scheda</p>
            <ul className="fsc-list" aria-hidden="true">
              {["Dichiarazione UE di conformità", "Documentazione tecnica", "Componenti e materiali", "Sostanze e metalli pesanti", "Ruolo nella filiera"].map((l) => (
                <li key={l}>
                  <span className="fsc-gap-dot" />
                  <span>
                    {l}
                    <span className="line" style={{ width: "60%", marginTop: 6 }} />
                  </span>
                  <span className="line" style={{ width: 64 }} />
                </li>
              ))}
            </ul>
            <p className="small muted" style={{ margin: "16px 0 0" }}>
              Qui compariranno componenti, ruolo probabile, documenti presenti e mancanti, e l&apos;email per il fornitore.
            </p>
          </div>
        )}

        {loading && (
          <div className="skeleton-stack" aria-label="Analisi in corso">
            <div className="skeleton" style={{ height: 26, width: "70%" }} />
            <div className="skeleton" style={{ height: 16, width: "45%" }} />
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 38 }} />
            ))}
          </div>
        )}

        {error && (
          <div className="alert alert-err" role="alert">
            <TriangleAlert size={18} aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {result && (
          <>
            <p className="h3" style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", fontWeight: 500 }}>
              {result.imballaggio?.nome}
            </p>
            <p className="small muted">
              {[result.imballaggio?.codice, result.imballaggio?.fornitore, result.imballaggio?.uso].filter(Boolean).join(" · ")}
            </p>

            <div className="alert alert-info result-block">
              <div>
                <p className="strong">Fabbricante: {result.ruolo?.fabbricante}</p>
                <p>Tu: {result.ruolo?.tu}. {result.ruolo?.spiegazione}</p>
              </div>
            </div>

            <div className="result-block">
              <h3>Verifiche</h3>
              <div className="table-wrap">
                <table className="data">
                  <tbody>
                    {result.verifiche?.map((v) => {
                      const [cls, label] = stateBadge[v.stato] ?? stateBadge.da_verificare;
                      return (
                        <tr key={v.titolo}>
                          <td>
                            <span className="strong">{v.titolo}</span>
                            <br />
                            <span className="small muted">
                              {v.dettaglio}
                              {v.riferimento ? ` · ${v.riferimento}` : ""}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <span className={`badge ${cls}`}>{label}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {result.componenti?.length > 0 && (
              <div className="result-block">
                <h3>Componenti rilevati</h3>
                <p className="small muted">{result.componenti.map((c) => `${c.nome} (${c.materiale})`).join(" · ")}</p>
              </div>
            )}

            <p className="small result-block">
              <span className="strong">Conservazione:</span> {result.conservazione}
            </p>

            {result.email_fornitore?.testo && (
              <div className="result-block">
                <h3>Email da mandare al fornitore</h3>
                <div className="copy-box">
                  <strong>Oggetto: {result.email_fornitore.oggetto}</strong>
                  {"\n\n"}
                  {result.email_fornitore.testo}
                </div>
              </div>
            )}

            <div className="actions-row">
              <button type="button" className="btn btn-secondary btn-sm" onClick={copyEmail}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copied ? "Copiata" : "Copia l'email"}
              </button>
              <Link href="/contatti" className="btn btn-primary btn-sm">
                Fallo su tutto il mio catalogo <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
