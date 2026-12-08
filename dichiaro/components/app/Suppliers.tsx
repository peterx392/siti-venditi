"use client";

import { Check, LoaderCircle, Mail, Plus, Send, Trash2, Wand2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { RequestRow } from "@/lib/fascicolo-types";

type S = { id: string; name: string; email: string | null; contact: string | null; gaps: number; total: number };
type R = RequestRow & { supplierId: string | null; supplierName: string; supplierEmail: string; codes: string[] };

const LABEL = { bozza: "Bozza", inviata: "Inviata", ricevuta: "Ricevuta" } as const;
const BADGE = { bozza: "badge-neutral", inviata: "badge-warn", ricevuta: "badge-ok" } as const;

export function Suppliers({ suppliers, requests }: { suppliers: S[]; requests: R[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"richieste" | "fornitori">(requests.length ? "richieste" : "fornitori");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ subject: "", body: "" });
  const [form, setForm] = useState({ name: "", email: "", contact: "" });

  const [msg, setMsg] = useState<string | null>(null);
  const [fix, setFix] = useState({ name: "", email: "" });

  async function call(url: string, method: string, body?: object) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const data = (await res.json().catch(() => ({}))) as { error?: string; id?: string };
    setMsg(res.ok ? null : data.error ?? "Operazione non riuscita. Riprova.");
    router.refresh();
    return res.ok ? data : null;
  }

  /** Salva l'email del destinatario di una richiesta; se manca anche il fornitore lo crea e lo collega. */
  async function saveRecipient(r: R) {
    if (!fix.email.trim()) return setMsg("Scrivi l'indirizzo email del fornitore.");
    if (r.supplierId) {
      await call("/api/app/fornitori", "PATCH", { id: r.supplierId, email: fix.email });
    } else {
      if (!fix.name.trim()) return setMsg("Scrivi il nome del fornitore.");
      const created = await call("/api/app/fornitori", "POST", { name: fix.name, email: fix.email });
      if (created?.id) await call("/api/app/richieste", "PATCH", { id: r.id, supplierId: created.id });
    }
    setFix({ name: "", email: "" });
  }

  function mailto(r: R, reminder = false) {
    const subject = reminder ? `Sollecito: ${r.subject}` : r.subject;
    const body = reminder ? `Buongiorno,\nvi ricordiamo la nostra richiesta del ${new Date(r.sent_at ?? r.created_at).toLocaleDateString("it-IT")}.\n\n${r.body}` : r.body;
    return `mailto:${encodeURIComponent(r.supplierEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  // Fornitori con articoli incompleti non ancora coperti da una richiesta aperta (bozza o inviata).
  const withGaps = suppliers.filter(
    (s) => s.gaps > requests.filter((r) => r.supplierId === s.id && r.status !== "ricevuta").reduce((n, r) => n + r.codes.length, 0),
  );
  const [bulk, setBulk] = useState<{ busy: boolean; done: string | null }>({ busy: false, done: null });

  /** Una bozza per ogni fornitore con articoli incompleti, in un clic (salta gli articoli già chiesti). */
  async function askAll() {
    setBulk({ busy: true, done: null });
    const res = await fetch("/api/app/richieste", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) });
    const d = (await res.json().catch(() => ({}))) as { error?: string; created?: number; articles?: number; orphan?: number };
    if (!res.ok) {
      setBulk({ busy: false, done: null });
      return setMsg(d.error ?? "Non riuscito.");
    }
    setMsg(null);
    setBulk({
      busy: false,
      done: `${d.created} ${d.created === 1 ? "richiesta pronta" : "richieste pronte"} per ${d.articles} articoli: le trovi qui sotto, aprile una alla volta nel tuo programma di posta.${d.orphan ? ` ${d.orphan} articoli incompleti non hanno un fornitore: indicalo nel fascicolo.` : ""}`,
    });
    setTab("richieste");
    router.refresh();
  }

  return (
    <>
      {withGaps.length > 0 && (
        <section className="bulk-ask">
          <div>
            <p className="strong" style={{ margin: 0 }}>
              {withGaps.length} {withGaps.length === 1 ? "fornitore ha" : "fornitori hanno"} articoli con documenti mancanti ancora da chiedere
            </p>
            <p className="small muted" style={{ margin: "2px 0 0" }}>
              Una richiesta per fornitore con tutti i suoi articoli e le voci che mancano, già scritta.
            </p>
          </div>
          <button type="button" className="btn btn-primary" disabled={bulk.busy} onClick={askAll}>
            {bulk.busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Wand2 size={18} aria-hidden="true" />} Prepara tutte le richieste
          </button>
        </section>
      )}
      {bulk.done && (
        <p className="alert alert-info" role="status">
          {bulk.done}
        </p>
      )}
      <nav className="tabs" aria-label="Sezioni">
        <button type="button" className={`tab ${tab === "richieste" ? "is-active" : ""}`} onClick={() => setTab("richieste")}>Richieste <span className="muted">{requests.length}</span></button>
        <button type="button" className={`tab ${tab === "fornitori" ? "is-active" : ""}`} onClick={() => setTab("fornitori")}>Fornitori <span className="muted">{suppliers.length}</span></button>
      </nav>

      {msg && <p className="form-error" role="alert">{msg}</p>}

      {tab === "richieste" &&
        (requests.length === 0 ? (
          <div className="app-empty">
            <h2 className="h3">Nessuna richiesta</h2>
            <p>Le richieste nascono dal fascicolo di un articolo (&quot;Chiedi al fornitore&quot;) o da un fornitore con articoli incompleti.</p>
          </div>
        ) : (
          <ul className="list-plain">
            {requests.map((r) => {
              const late = r.status === "inviata" && r.sent_at && Date.now() - new Date(r.sent_at).getTime() > 10 * 864e5;
              return (
                <li key={r.id} className="card stack-sm">
                  <div className="row-actions" style={{ justifyContent: "space-between" }}>
                    <div>
                      <p className="check-title">{r.supplierName}</p>
                      <p className="small muted" style={{ margin: 0 }}>
                        {r.codes.join(", ") || "—"} · creata il {new Date(r.created_at).toLocaleDateString("it-IT")}
                        {r.sent_at && ` · inviata il ${new Date(r.sent_at).toLocaleDateString("it-IT")}`}
                      </p>
                    </div>
                    <span className={`badge ${late ? "badge-err" : BADGE[r.status]}`}>{late ? "Da sollecitare" : LABEL[r.status]}</span>
                  </div>
                  {editing === r.id ? (
                    <div className="stack-sm">
                      <label className="field">Oggetto<input value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} /></label>
                      <label className="field">Testo<textarea rows={12} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></label>
                      <div className="row-actions">
                        <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await call("/api/app/richieste", "PATCH", { id: r.id, ...draft }); setEditing(null); }}>Salva</button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>Annulla</button>
                      </div>
                    </div>
                  ) : (
                    <details>
                      <summary className="small strong">{r.subject}</summary>
                      <pre className="raw-text">{r.body}</pre>
                    </details>
                  )}
                  {r.status !== "ricevuta" && !r.supplierEmail && (
                    <form
                      className="alert alert-warn stack-sm"
                      onSubmit={(e) => { e.preventDefault(); saveRecipient(r); }}
                    >
                      <p style={{ margin: 0 }}>
                        <strong>Manca l&apos;email del destinatario.</strong>{" "}
                        {r.supplierId ? `Scrivi l'indirizzo di ${r.supplierName}: la richiesta si aprirà già indirizzata.` : "Indica a chi va mandata: salviamo il fornitore e la richiesta si aprirà già indirizzata."}
                      </p>
                      <div className="row-actions" style={{ alignItems: "flex-end" }}>
                        {!r.supplierId && (
                          <label className="field" style={{ flex: "1 1 180px" }}>Fornitore<input required value={fix.name} onChange={(e) => setFix({ ...fix, name: e.target.value })} /></label>
                        )}
                        <label className="field" style={{ flex: "1 1 220px" }}>Email<input type="email" required value={fix.email} onChange={(e) => setFix({ ...fix, email: e.target.value })} /></label>
                        <button className="btn btn-secondary btn-sm">Salva destinatario</button>
                      </div>
                    </form>
                  )}
                  <div className="row-actions">
                    {r.status !== "ricevuta" && (
                      <a className="btn btn-secondary btn-sm" href={mailto(r, !!late)} onClick={() => r.status === "bozza" && call("/api/app/richieste", "PATCH", { id: r.id, status: "inviata" })}>
                        <Mail size={16} aria-hidden="true" /> {late ? "Sollecita via email" : r.status === "bozza" ? "Apri nella tua email" : "Riapri l'email"}
                      </a>
                    )}
                    {r.status === "bozza" && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => call("/api/app/richieste", "PATCH", { id: r.id, status: "inviata" })}>
                        <Send size={16} aria-hidden="true" /> Segna come inviata
                      </button>
                    )}
                    {r.status === "inviata" && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => call("/api/app/richieste", "PATCH", { id: r.id, status: "ricevuta" })}>
                        <Check size={16} aria-hidden="true" /> Risposta ricevuta
                      </button>
                    )}
                    {r.status === "bozza" && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(r.id); setDraft({ subject: r.subject, body: r.body }); }}>Modifica testo</button>
                    )}
                    <button type="button" className="icon-btn" aria-label="Elimina la richiesta" onClick={() => call(`/api/app/richieste?id=${r.id}`, "DELETE")}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {r.status === "ricevuta" && <p className="field-hint">Carica i documenti ricevuti con &quot;Analizza una scheda&quot;: il fascicolo si aggiorna da solo.</p>}
                </li>
              );
            })}
          </ul>
        ))}

      {tab === "fornitori" && (
        <div className="stack">
          <form
            className="card row-actions"
            style={{ alignItems: "flex-end" }}
            onSubmit={async (e) => { e.preventDefault(); await call("/api/app/fornitori", "POST", form); setForm({ name: "", email: "", contact: "" }); }}
          >
            <label className="field" style={{ flex: "1 1 200px" }}>Fornitore<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="field" style={{ flex: "1 1 200px" }}>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label className="field" style={{ flex: "1 1 160px" }}>Referente<input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></label>
            <button className="btn btn-secondary"><Plus size={16} aria-hidden="true" /> Aggiungi</button>
          </form>
          {suppliers.length > 0 && (
            <div className="table-wrap">
              <table className="tbl tbl-cards">
                <thead><tr><th>Fornitore</th><th>Email</th><th>Articoli</th><th aria-label="Azioni" /></tr></thead>
                <tbody>
                  {suppliers.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.name}</strong>{s.contact && <div className="small muted">{s.contact}</div>}</td>
                      <td data-label="Email">
                        <input
                          type="email"
                          defaultValue={s.email ?? ""}
                          placeholder="aggiungi email"
                          onBlur={(e) => e.target.value !== (s.email ?? "") && call("/api/app/fornitori", "PATCH", { id: s.id, email: e.target.value, contact: s.contact })}
                          aria-label={`Email di ${s.name}`}
                        />
                      </td>
                      <td data-label="Articoli" className="small">{s.total} · {s.gaps} incompleti</td>
                      <td>
                        <div className="row-actions">
                          {s.gaps > 0 && (
                            <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { await call("/api/app/richieste", "POST", { supplierId: s.id }); setTab("richieste"); }}>
                              Chiedi i documenti
                            </button>
                          )}
                          <button type="button" className="icon-btn" aria-label={`Elimina ${s.name}`} onClick={() => confirm(`Eliminare ${s.name}?`) && call(`/api/app/fornitori?id=${s.id}`, "DELETE")}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}
