"use client";

import { Copy, FileText, Link2, Send, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ROLE_LABEL, STATUS_LABEL, type Article, type Status } from "@/lib/fascicolo-types";

/**
 * Stato delle voci come in una task list (GOV.UK Design System, docs/design/pattern.md):
 * colore solo su ciò che chiede un'azione, "Presente" in testo semplice, "Non serve" grigio e non attivo.
 */
const TASK_CLASS: Record<Status, string> = {
  mancante: "task-todo",
  da_verificare: "task-check",
  presente: "task-done",
  non_applicabile: "task-off",
};

type Doc = { id: string; name: string; kind: string | null; date: string | null; created_at: string; hasFile: boolean };

export function Fascicolo({
  article,
  help,
  docs,
  suppliers,
  canShare,
  shareUrl,
}: {
  article: Article;
  help: Record<string, string>;
  docs: Doc[];
  suppliers: { id: string; name: string }[];
  canShare: boolean;
  shareUrl: string | null;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);

  async function patch(body: object) {
    const res = await fetch(`/api/app/articoli/${article.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) setMsg(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Non riuscito.");
    router.refresh();
  }

  async function request() {
    const res = await fetch("/api/app/richieste", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ articleIds: [article.id], supplierId: article.supplier_id }) });
    if (res.ok) router.push("/app/fornitori");
    else setMsg(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Non riuscito.");
  }

  const gaps = article.checklist.filter((c) => c.status === "mancante" || c.status === "da_verificare").length;
  const relevant = article.checklist.filter((c) => c.status !== "non_applicabile");
  const nDone = relevant.filter((c) => c.status === "presente").length;
  const nTodo = relevant.filter((c) => c.status === "mancante").length;
  const nCheck = relevant.filter((c) => c.status === "da_verificare").length;
  const summary = [
    `${nDone} di ${relevant.length} voci a posto`,
    nTodo ? `${nTodo} da chiedere` : "",
    nCheck ? `${nCheck} da verificare` : "",
  ].filter(Boolean).join(" · ");

  return (
    <div className="app-grid-main">
      <div className="stack">
        {msg && <p className="alert alert-warn" role="alert">{msg}</p>}
        <section className="card">
          <div className="row-actions" style={{ justifyContent: "space-between" }}>
            <div>
              <h2 className="h3" style={{ margin: 0 }}>Checklist PPWR</h2>
              <p className="task-summary" aria-live="polite">{summary}</p>
            </div>
            <div className="row-actions">
              <Link href={`/app/analizza?articolo=${article.id}`} className="btn btn-secondary btn-sm">
                <Upload size={16} aria-hidden="true" /> Aggiungi un documento
              </Link>
              {gaps > 0 && (
                <button type="button" className="btn btn-primary btn-sm" onClick={request}>
                  <Send size={16} aria-hidden="true" /> Chiedi al fornitore
                </button>
              )}
            </div>
          </div>
          {article.role === "da_capire" && (
            <div className="role-ask mt-24" role="group" aria-labelledby="role-ask-q">
              <p className="role-ask-kicker">Prima una domanda</p>
              <p className="role-ask-q" id="role-ask-q">Sull&apos;imballaggio c&apos;è il tuo marchio o quello di un tuo cliente?</p>
              <p className="field-hint" style={{ margin: 0 }}>
                Chi fa fabbricare un imballaggio con il proprio nome o marchio è il fabbricante e redige la dichiarazione UE (art. 3). Puoi cambiare risposta quando vuoi.
              </p>
              <div className="row-actions">
                <button type="button" className="btn btn-secondary" onClick={() => patch({ own_brand: true })}>Sì, c&apos;è un marchio</button>
                <button type="button" className="btn btn-secondary" onClick={() => patch({ own_brand: false, role: "distributore" })}>No, lo vendo com&apos;è</button>
              </div>
            </div>
          )}
          <ul className="task-list mt-24">
            {article.checklist.map((c) => (
              <li key={c.key} className={`task-row ${TASK_CLASS[c.status]}`}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="check-title">{c.label}</p>
                  <p className="field-hint" style={{ margin: "2px 0 0" }}>{c.ref} · {help[c.key]}</p>
                  {c.note && <p className="small" style={{ margin: "6px 0 0" }}>{c.note}</p>}
                  {c.source && <p className="field-hint" style={{ margin: "4px 0 0" }}>Fonte: {c.source}</p>}
                </div>
                {c.status === "non_applicabile" ? (
                  <span className="task-status">{STATUS_LABEL[c.status]}</span>
                ) : (
                  <select
                    className={`task-select ${TASK_CLASS[c.status]}`}
                    value={c.status}
                    aria-label={`Stato di ${c.label}`}
                    onChange={(e) => patch({ item: { key: c.key, status: e.target.value as Status } })}
                  >
                    <option value="presente">Presente</option>
                    <option value="da_verificare">Da verificare</option>
                    <option value="mancante">Da chiedere</option>
                  </select>
                )}
              </li>
            ))}
          </ul>
        </section>

        {(article.components ?? []).length > 0 && (
          <section className="card">
            <h2 className="h3" style={{ marginTop: 0 }}>Componenti</h2>
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Componente</th><th>Materiale</th><th>Note</th></tr></thead>
                <tbody>
                  {(article.components ?? []).map((c, i) => (
                    <tr key={i}><td>{c.name}</td><td>{c.material}</td><td className="small muted">{c.note}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="card">
          <h2 className="h3" style={{ marginTop: 0 }}>Documenti</h2>
          {docs.length === 0 ? (
            <p className="small muted">Nessun documento. Carica la scheda o la dichiarazione del fornitore.</p>
          ) : (
            <ul className="list-plain">
              {docs.map((d) => (
                <li key={d.id} className="row-actions" style={{ justifyContent: "space-between" }}>
                  <span className="row-actions">
                    <FileText size={16} aria-hidden="true" />
                    {d.hasFile ? <a href={`/api/app/file?id=${d.id}`} target="_blank" rel="noreferrer">{d.name}</a> : <span>{d.name}</span>}
                  </span>
                  <span className="small muted">{d.kind ?? "documento"} · {d.date ?? new Date(d.created_at).toLocaleDateString("it-IT")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="stack">
        <section className="card stack-sm">
          <h2 className="h3" style={{ margin: 0 }}>Il tuo ruolo</h2>
          <p className="small muted" style={{ margin: 0 }}>
            Oggi: <strong>{ROLE_LABEL[article.role]}</strong>. Chi fa fabbricare un imballaggio con il proprio nome o marchio è il fabbricante e redige la dichiarazione.
          </p>
          <label className="check">
            <input type="checkbox" checked={article.own_brand} onChange={(e) => patch({ own_brand: e.target.checked })} /> C&apos;è il mio marchio (o quello di un mio cliente)
          </label>
          <label className="check">
            <input type="checkbox" checked={article.food_contact} onChange={(e) => patch({ food_contact: e.target.checked })} /> A contatto con alimenti
          </label>
          <label className="check">
            <input type="checkbox" checked={article.reusable} onChange={(e) => patch({ reusable: e.target.checked })} /> Riutilizzabile (conservazione 10 anni)
          </label>
          {!article.own_brand && (
            <label className="field">
              Ruolo nella filiera
              <select value={article.role} onChange={(e) => patch({ role: e.target.value })}>
                <option value="distributore">Distributore</option>
                <option value="importatore">Importatore</option>
                <option value="da_capire">Da capire</option>
              </select>
            </label>
          )}
          <label className="field">
            Fornitore
            <select value={article.supplier_id ?? ""} onChange={(e) => patch({ supplier_id: e.target.value || null })}>
              <option value="">Nessuno</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
        </section>

        <section className="card stack-sm">
          <h2 className="h3" style={{ margin: 0 }}>Link per i clienti</h2>
          {canShare ? (
            <>
              <p className="small muted" style={{ margin: 0 }}>Una pagina in sola lettura con checklist e documenti di questo articolo. La spegni quando vuoi.</p>
              <label className="check">
                <input type="checkbox" checked={article.share_enabled} onChange={(e) => patch({ share: e.target.checked })} /> Condividi il fascicolo
              </label>
              {article.share_enabled && shareUrl && (
                <div className="copy-box">
                  <code className="small" style={{ wordBreak: "break-all" }}>{shareUrl}</code>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(shareUrl)}>
                    <Copy size={16} aria-hidden="true" /> Copia
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="small muted" style={{ margin: 0 }}>
              <Link2 size={14} aria-hidden="true" /> Incluso nel piano Distributore Pro.
            </p>
          )}
        </section>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          style={{ justifySelf: "start" }}
          onClick={async () => {
            if (!confirm("Eliminare il fascicolo e i suoi documenti?")) return;
            await fetch(`/api/app/articoli/${article.id}`, { method: "DELETE" });
            router.push("/app/articoli");
          }}
        >
          <Trash2 size={16} aria-hidden="true" /> Elimina il fascicolo
        </button>
      </aside>
    </div>
  );
}
