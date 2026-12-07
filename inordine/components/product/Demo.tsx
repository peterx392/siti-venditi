"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, Download, FileText, LoaderCircle, ScanText, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { FilePicker, type PickedFile } from "@/components/FilePicker";
import { LeadForm } from "@/components/LeadForm";
import { catalog, sampleEmail } from "@/lib/catalog";

type Line = {
  testo_originale: string;
  quantita: number | null;
  unita: string | null;
  codice: string | null;
  descrizione_catalogo: string | null;
  confidenza: "alta" | "media" | "bassa";
  motivo: string;
  alternative: string[];
};

type Result = {
  is_order: boolean;
  cliente: { nome: string | null; email: string | null };
  riferimento: string | null;
  data_consegna: string | null;
  indirizzo_consegna: string | null;
  righe: Line[];
  note: string | null;
  domande_al_cliente: string[];
  elapsed_ms: number;
};

const confBadge = {
  alta: { cls: "badge-ok", label: "sicuro" },
  media: { cls: "badge-warn", label: "verifica" },
  bassa: { cls: "badge-err", label: "da completare" },
};

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function toCsv(r: Result) {
  const head = "codice;descrizione;quantita;unita;confidenza;testo_originale";
  const rows = r.righe.map((l) =>
    [l.codice ?? "", l.descrizione_catalogo ?? "", l.quantita ?? "", l.unita ?? "", l.confidenza, l.testo_originale]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(";")
  );
  return [head, ...rows].join("\n");
}

function toXml(r: Result) {
  const rows = r.righe
    .map(
      (l) =>
        `    <Riga codice="${esc(l.codice ?? "")}" quantita="${l.quantita ?? ""}" unita="${esc(l.unita ?? "")}">${esc(
          l.descrizione_catalogo ?? l.testo_originale
        )}</Riga>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Formato generico d'esempio: nel prodotto viene adattato al tracciato del tuo gestionale. -->
<Ordine riferimento="${esc(r.riferimento ?? "")}" consegna="${esc(r.data_consegna ?? "")}">
  <Cliente nome="${esc(r.cliente?.nome ?? "")}" email="${esc(r.cliente?.email ?? "")}" />
  <Righe>
${rows}
  </Righe>
</Ordine>`;
}

export function Demo() {
  const [text, setText] = useState(sampleEmail);
  const [file, setFile] = useState<PickedFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function run() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, file: file ? { name: file.name, type: file.type, data: file.data } : null }),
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

  const sure = result?.righe.filter((r) => r.confidenza === "alta").length ?? 0;

  return (
    <div className="demo-grid">
      <div className="panel">
        <div className="panel-title">
          <h2>1 · L&apos;ordine del cliente</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setText(sampleEmail)}>
            Usa l&apos;esempio
          </button>
        </div>
        <label className="field">
          <span>Testo dell&apos;email</span>
          <textarea rows={14} value={text} onChange={(e) => setText(e.target.value)} placeholder="Incolla qui l'email d'ordine…" />
        </label>
        <div className="mt-32">
          <FilePicker value={file} onChange={setFile} />
        </div>
        <button type="button" className="btn btn-primary btn-block mt-32" onClick={run} disabled={loading || (!text.trim() && !file)}>
          {loading ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <ScanText size={18} aria-hidden="true" />}
          {loading ? "Sto leggendo l'ordine…" : "Estrai e abbina l'ordine"}
        </button>
        <details className="mt-32 small">
          <summary className="strong">Vedi il catalogo d&apos;esempio ({catalog.length} articoli)</summary>
          <div className="table-wrap mt-32">
            <table className="data">
              <thead>
                <tr>
                  <th>Codice</th>
                  <th>Descrizione</th>
                </tr>
              </thead>
              <tbody>
                {catalog.map((c) => (
                  <tr key={c.code}>
                    <td className="mono">{c.code}</td>
                    <td>{c.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>

      <div className="panel" aria-live="polite">
        <div className="panel-title">
          <h2>2 · L&apos;ordine pronto per il gestionale</h2>
          {result && (
            <span className="badge badge-neutral tabular">{(result.elapsed_ms / 1000).toFixed(1)} s</span>
          )}
        </div>

        {!result && !loading && !error && (
          <div className="mod mod-empty" style={{ boxShadow: "none" }}>
            <div className="mod-sheet">
              <div className="mod-title">
                <strong>Modulo d&apos;ordine</strong>
                <span className="colhead">in attesa</span>
              </div>
              <div className="mod-row mod-cols colhead">
                <span>N°</span>
                <span>Codice</span>
                <span>Descrizione</span>
                <span style={{ textAlign: "right" }}>Q.tà</span>
                <span>Stato</span>
              </div>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="mod-row" aria-hidden="true">
                  <span className="mod-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mod-line" />
                  <span className="mod-line" style={{ width: `${80 - i * 9}%` }} />
                  <span className="mod-line" />
                  <span className="mod-line" />
                </div>
              ))}
              <p className="small muted" style={{ margin: "16px 0 0", display: "flex", gap: 8, alignItems: "center" }}>
                <FileText size={16} aria-hidden="true" /> Le righe si compilano qui, con il codice del catalogo e lo stato di ogni riga.
              </p>
            </div>
          </div>
        )}

        {loading && (
          <div className="skeleton-stack" aria-label="Analisi in corso">
            <div className="skeleton" style={{ height: 22, width: "60%" }} />
            <div className="skeleton" style={{ height: 16, width: "40%" }} />
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 40 }} />
            ))}
          </div>
        )}

        {error && (
          <div className="alert alert-err" role="alert">
            <TriangleAlert size={18} aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {result && !result.is_order && (
          <div className="alert alert-warn">
            <TriangleAlert size={18} aria-hidden="true" />
            <p>Questo documento non sembra un ordine. Nel prodotto, messaggi così vengono lasciati in casella senza consumare analisi.</p>
          </div>
        )}

        {result && result.is_order && (
          <>
            <div className="actions-row" style={{ marginTop: 0 }}>
              <span className="badge badge-neutral">Cliente: {result.cliente?.nome || result.cliente?.email || "n.d."}</span>
              {result.riferimento && <span className="badge badge-neutral">Rif. {result.riferimento}</span>}
              {result.data_consegna && <span className="badge badge-neutral">Consegna {result.data_consegna}</span>}
              <span className="badge badge-ok">
                {sure}/{result.righe.length} righe sicure
              </span>
            </div>
            <div className="table-wrap result-block">
              <table className="data">
                <thead>
                  <tr>
                    <th>Codice</th>
                    <th>Articolo</th>
                    <th>Q.tà</th>
                    <th>Stato</th>
                  </tr>
                </thead>
                <tbody>
                  {result.righe.map((l, i) => {
                    const b = confBadge[l.confidenza] ?? confBadge.bassa;
                    return (
                      <tr key={i}>
                        <td className="mono">{l.codice ?? "—"}</td>
                        <td>
                          <span className="strong">{l.descrizione_catalogo ?? "Nessun articolo certo"}</span>
                          <br />
                          <span className="muted small">“{l.testo_originale}” · {l.motivo}</span>
                          {l.alternative?.length > 0 && (
                            <>
                              <br />
                              <span className="small muted">Alternative: {l.alternative.join(", ")}</span>
                            </>
                          )}
                        </td>
                        <td className="tabular">
                          {l.quantita ?? "—"} {l.unita ?? ""}
                        </td>
                        <td>
                          <span className={`badge ${b.cls}`}>{b.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {result.indirizzo_consegna && (
              <p className="small muted result-block">Consegna: {result.indirizzo_consegna}</p>
            )}

            {result.domande_al_cliente?.length > 0 && (
              <div className="result-block">
                <h3>Da chiarire con il cliente</h3>
                <ul className="small" style={{ paddingLeft: "1.2em" }}>
                  {result.domande_al_cliente.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="actions-row">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => download("ordine.csv", toCsv(result), "text/csv")}>
                <Download size={16} aria-hidden="true" /> CSV
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => download("ordine.xml", toXml(result), "application/xml")}>
                <Download size={16} aria-hidden="true" /> XML
              </button>
              <a href="#prova-sui-tuoi-ordini" className="btn btn-primary btn-sm">
                Provalo con il mio catalogo <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>

            {/* Esperimento E6 (docs/crescita.md): la richiesta di pilota è qui, subito dopo il risultato, invece che su un'altra pagina. */}
            <section id="prova-sui-tuoi-ordini" className="result-block demo-pilot" aria-labelledby="pilota-titolo">
              <h3 id="pilota-titolo">Ora sui tuoi ordini, gratis</h3>
              <p className="small muted">
                Questo era un catalogo d&apos;esempio. Mandaci il tuo listino (anche un export CSV) e 10 ordini veri: te li restituiamo letti e
                abbinati ai tuoi codici, da controllare con te in una chiamata. Nessun abbonamento richiesto.
              </p>
              <LeadForm topics={["Pilota dalla demo: 10 ordini veri"]} compact />
            </section>
          </>
        )}
      </div>
    </div>
  );
}
