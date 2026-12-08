"use client";

import { Check, Copy, FileText, LoaderCircle, Mail, Trash2, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import {
  docState,
  guessCode,
  guessKind,
  itDate,
  KIND_LABEL,
  KINDS,
  mailto,
  normCode,
  STATE_BADGE,
  STATE_LABEL,
  supplierRequest,
  type DocKind,
  type DocRow,
  type Supplier,
} from "@/lib/certificati";

const MAX = 3_500_000;

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/* ---------- 1. Acquisti ---------- */

export function PurchasesImport({ rows, suppliers, lastImport }: { rows: number; suppliers: number; lastImport: string | null }) {
  const router = useRouter();
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [replace, setReplace] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(rows === 0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function send() {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/app/acquisti", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ csv, replace }) });
    const d = (await res.json().catch(() => ({}))) as { error?: string; added?: number; suppliers?: number; duplicates?: number; undated?: number; skipped?: number };
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: d.error ?? "Non riuscito." });
    const parts = [`${d.added} righe di acquisto importate`, d.suppliers ? `${d.suppliers} fornitori nuovi` : ""];
    if (d.duplicates) parts.push(`${d.duplicates} già presenti`);
    if (d.skipped) parts.push(`${d.skipped} senza codice o fornitore`);
    if (d.undated) parts.push(`${d.undated} senza data (useremo comunque il fornitore)`);
    setMsg({ ok: true, text: `${parts.filter(Boolean).join(" · ")}.` });
    track("acquisti_importati", { righe: d.added ?? 0 });
    setCsv("");
    setFileName("");
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="stack-sm">
      {msg && (
        <p className={`alert ${msg.ok ? "alert-info" : "alert-warn"}`} role="status">
          {msg.text}
        </p>
      )}
      {rows > 0 && !open ? (
        <div className="row-actions" style={{ justifyContent: "space-between" }}>
          <p className="small cert-ok" style={{ margin: 0 }}>
            <Check size={14} aria-hidden="true" /> {rows.toLocaleString("it-IT")} righe di acquisto da {suppliers} fornitori
            {lastImport ? ` · ultimo import ${itDate(lastImport)}` : ""}
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(true)}>
            <Upload size={14} aria-hidden="true" /> Aggiorna gli acquisti
          </button>
        </div>
      ) : (
        <>
          <p className="small muted">
            Dal gestionale esporta in CSV le righe dei documenti di acquisto (fatture o DDT dei fornitori), o la statistica &ldquo;acquisti per articolo&rdquo;. Servono
            due colonne: <strong>codice articolo</strong> e <strong>fornitore</strong>. Se ci sono, usiamo anche data, numero documento, lotto ed email del
            fornitore. Reimportare lo stesso file non crea doppioni.
          </p>
          <label className="dropzone">
            <Upload size={18} aria-hidden="true" />
            <span>{fileName ? <strong>{fileName}</strong> : <>Scegli il file CSV degli acquisti</>}</span>
            <input
              type="file"
              accept=".csv,.txt,text/csv"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setFileName(f.name);
                setCsv(await f.text());
              }}
            />
          </label>
          <details>
            <summary className="small">Oppure incolla le righe</summary>
            <textarea
              className="textarea-lg mt-4"
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
              placeholder={"codice;fornitore;data;documento;lotto\nNST-4850;Adesivi Nord Srl;12/09/2026;FT 1182;L2609"}
              aria-label="Righe di acquisto"
            />
          </details>
          {rows > 0 && (
            <label className="check small">
              <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> Sostituisci gli acquisti già importati
            </label>
          )}
          <div className="row-actions">
            <button type="button" className="btn btn-primary" disabled={busy || !csv.trim()} onClick={send}>
              {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />} Importa gli acquisti
            </button>
            {rows > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                Annulla
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- 2. Caricamento documenti ---------- */

type Pending = { id: string; file: File; code: string; kind: DocKind; supplier_id: string; valid_until: string; state: "attesa" | "carico" | "fatto" | "errore"; error?: string };

export function DocumentsUpload({ codes, suppliers, supplierOf }: { codes: string[]; suppliers: Supplier[]; supplierOf: Record<string, string> }) {
  const router = useRouter();
  const [items, setItems] = useState<Pending[]>([]);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  function add(files: FileList | null) {
    if (!files) return;
    const next: Pending[] = [];
    for (const file of Array.from(files)) {
      const code = guessCode(file.name, codes) ?? "";
      next.push({
        id: `${file.name}-${file.size}-${Math.random()}`,
        file,
        code,
        kind: guessKind(file.name),
        supplier_id: code ? (supplierOf[normCode(code)] ?? "") : guessSupplier(file.name, suppliers),
        valid_until: "",
        state: file.size > MAX ? "errore" : "attesa",
        error: file.size > MAX ? "Oltre 3,5 MB" : undefined,
      });
    }
    setItems((xs) => [...xs, ...next]);
  }

  function set(id: string, patch: Partial<Pending>) {
    setItems((xs) =>
      xs.map((x) => {
        if (x.id !== id) return x;
        const n = { ...x, ...patch };
        // Cambiando il codice, proponi il fornitore da cui lo compri (se non è già stato scelto a mano).
        if (patch.code !== undefined && !x.supplier_id) n.supplier_id = supplierOf[normCode(patch.code)] ?? "";
        return n;
      }),
    );
  }

  async function uploadAll() {
    setBusy(true);
    let ok = 0;
    for (const it of items) {
      if (it.state !== "attesa") continue;
      set(it.id, { state: "carico" });
      try {
        const data = await toBase64(it.file);
        const res = await fetch("/api/app/documenti", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file: { name: it.file.name, type: it.file.type || "application/pdf", data },
            code: it.code || null,
            kind: it.kind,
            supplier_id: it.supplier_id || null,
            valid_until: it.valid_until || null,
          }),
        });
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) throw new Error(d.error ?? "Non riuscito");
        set(it.id, { state: "fatto" });
        ok++;
      } catch (e) {
        set(it.id, { state: "errore", error: e instanceof Error ? e.message : "Non riuscito" });
      }
    }
    setBusy(false);
    if (ok) {
      track("documenti_caricati", { n: ok });
      router.refresh();
      setTimeout(() => setItems((xs) => xs.filter((x) => x.state !== "fatto")), 1500);
    }
  }

  const waiting = items.filter((i) => i.state === "attesa").length;

  return (
    <div className="stack-sm">
      <label
        className={`dropzone ${over ? "is-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
      >
        <Upload size={18} aria-hidden="true" />
        <span>
          <span className="strong">Trascina qui i PDF</span> o sceglili · anche tanti insieme · max 3,5 MB l&apos;uno
        </span>
        <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx" onChange={(e) => add(e.target.files)} />
      </label>
      <datalist id="cert-codes">
        {codes.slice(0, 3000).map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      {items.length > 0 && (
        <>
          <p className="small muted">
            Codice, tipo e fornitore sono letti dal nome del file: controllali prima di caricare. Senza codice il documento vale per tutti i prodotti del fornitore
            (es. certificato ISO 9001).
          </p>
          <div className="table-wrap">
            <table className="tbl cert-upload">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Codice articolo</th>
                  <th>Tipo</th>
                  <th>Fornitore</th>
                  <th>Valido fino al</th>
                  <th aria-label="Stato" />
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <td className="small cert-file">{it.file.name}</td>
                    <td>
                      <input
                        className="cert-input mono"
                        list="cert-codes"
                        value={it.code}
                        placeholder="tutti i prodotti"
                        aria-label={`Codice per ${it.file.name}`}
                        disabled={it.state !== "attesa"}
                        onChange={(e) => set(it.id, { code: e.target.value })}
                      />
                    </td>
                    <td>
                      <select className="cert-input" value={it.kind} aria-label="Tipo di documento" disabled={it.state !== "attesa"} onChange={(e) => set(it.id, { kind: e.target.value as DocKind })}>
                        {KINDS.map((k) => (
                          <option key={k.key} value={k.key}>
                            {k.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select className="cert-input" value={it.supplier_id} aria-label="Fornitore" disabled={it.state !== "attesa"} onChange={(e) => set(it.id, { supplier_id: e.target.value })}>
                        <option value="">—</option>
                        {suppliers.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        className="cert-input"
                        type="date"
                        value={it.valid_until}
                        aria-label="Scadenza"
                        disabled={it.state !== "attesa"}
                        onChange={(e) => set(it.id, { valid_until: e.target.value })}
                      />
                    </td>
                    <td className="small">
                      {it.state === "attesa" && (
                        <button type="button" className="icon-btn" aria-label="Togli dalla lista" onClick={() => setItems((xs) => xs.filter((x) => x.id !== it.id))}>
                          <X size={14} />
                        </button>
                      )}
                      {it.state === "carico" && <LoaderCircle size={16} className="spin" aria-label="Carico" />}
                      {it.state === "fatto" && <span className="badge badge-ok">caricato</span>}
                      {it.state === "errore" && <span className="badge badge-err">{it.error}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row-actions">
            <button type="button" className="btn btn-primary" disabled={busy || !waiting} onClick={uploadAll}>
              {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />} Carica{" "}
              {waiting === 1 ? "1 documento" : `${waiting} documenti`}
            </button>
            <span className="small muted">Se c&apos;era già un documento dello stesso tipo per quel prodotto, il nuovo diventa la revisione in uso.</span>
          </div>
        </>
      )}
    </div>
  );
}

function guessSupplier(fileName: string, suppliers: Supplier[]): string {
  const n = fileName.toLowerCase();
  const hit = suppliers
    .map((s) => ({ s, w: s.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !["srl", "spa", "snc"].includes(w)) }))
    .find((x) => x.w.length && x.w.some((w) => n.includes(w)));
  return hit?.s.id ?? "";
}

/* ---------- 3. Elenco documenti ---------- */

export function DocumentsTable({ docs, suppliers }: { docs: DocRow[]; suppliers: Supplier[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"tutti" | "scadenza">("tutti");
  const byId = useMemo(() => new Map(suppliers.map((s) => [s.id, s.name])), [suppliers]);
  const live = docs.filter((d) => !d.replaced_by);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return live
      .filter((d) => filter === "tutti" || docState(d) !== "valido")
      .filter((d) => !s || `${d.code ?? ""} ${d.name} ${byId.get(d.supplier_id ?? "") ?? ""} ${KIND_LABEL[d.kind]}`.toLowerCase().includes(s))
      .slice(0, 300);
  }, [live, q, filter, byId]);
  const expiring = live.filter((d) => docState(d) !== "valido").length;

  async function patch(id: string, body: Record<string, string | null>) {
    await fetch("/api/app/documenti", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...body }) });
    router.refresh();
  }
  async function del(id: string) {
    if (!confirm("Eliminare questo documento dall'archivio?")) return;
    await fetch(`/api/app/documenti?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  if (!live.length) return <p className="small muted">Ancora nessun documento caricato.</p>;
  return (
    <div className="stack-sm">
      <div className="row-actions" style={{ justifyContent: "space-between" }}>
        <input className="search-input" type="search" placeholder={`Cerca tra ${live.length} documenti`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cerca documenti" />
        <div className="segmented" role="group" aria-label="Filtro">
          <button type="button" aria-pressed={filter === "tutti"} onClick={() => setFilter("tutti")}>
            Tutti
          </button>
          <button type="button" aria-pressed={filter === "scadenza"} onClick={() => setFilter("scadenza")}>
            Scaduti o in scadenza ({expiring})
          </button>
        </div>
      </div>
      <div className="table-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>Codice</th>
              <th>Documento</th>
              <th>Fornitore</th>
              <th>Valido fino al</th>
              <th aria-label="Azioni" />
            </tr>
          </thead>
          <tbody>
            {list.map((d) => {
              const st = docState(d);
              return (
                <tr key={d.id}>
                  <td className="mono small">{d.code ?? <span className="muted">tutti i prodotti</span>}</td>
                  <td>
                    <a href={`/api/app/documenti/${d.id}`} target="_blank" rel="noreferrer" className="cert-doc-link">
                      <FileText size={14} aria-hidden="true" /> {KIND_LABEL[d.kind]}
                    </a>
                    <span className="cert-sub muted">{d.name} · caricato il {itDate(d.created_at)}</span>
                  </td>
                  <td className="small">{byId.get(d.supplier_id ?? "") ?? "—"}</td>
                  <td>
                    <input
                      className="cert-input"
                      type="date"
                      defaultValue={d.valid_until ?? ""}
                      aria-label={`Scadenza di ${d.name}`}
                      onBlur={(e) => e.target.value !== (d.valid_until ?? "") && patch(d.id, { valid_until: e.target.value || null })}
                    />
                    {st !== "valido" && <span className={`badge ${STATE_BADGE[st]} cert-badge`}>{STATE_LABEL[st]}</span>}
                  </td>
                  <td>
                    <button type="button" className="icon-btn" aria-label={`Elimina ${d.name}`} onClick={() => del(d.id)}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {list.length === 300 && <p className="small muted">Mostro i primi 300: usa la ricerca.</p>}
    </div>
  );
}

/* ---------- 4. Fornitori ---------- */

export type SupplierRow = Supplier & { codes: number; docs: number; missing: { code: string; description: string | null; expired: boolean }[] };

export function SupplierTable({ rows, company }: { rows: SupplierRow[]; company: string | null }) {
  const router = useRouter();
  const [copied, setCopied] = useState<string | null>(null);
  async function saveEmail(id: string, email: string) {
    const res = await fetch("/api/app/fornitori", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, email }) });
    if (!res.ok) alert(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Non riuscito.");
    router.refresh();
  }
  if (!rows.length) return <p className="small muted">I fornitori compaiono qui dopo aver importato gli acquisti.</p>;
  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>Fornitore</th>
            <th>Email per i documenti</th>
            <th className="num">Articoli</th>
            <th className="num">Documenti</th>
            <th>Da chiedere</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const r = s.missing.length ? supplierRequest({ company, supplier: s.name, items: s.missing }) : null;
            return (
              <tr key={s.id}>
                <td className="strong">{s.name}</td>
                <td>
                  <input
                    className="cert-input"
                    type="email"
                    defaultValue={s.email ?? ""}
                    placeholder="qualita@fornitore.it"
                    aria-label={`Email di ${s.name}`}
                    onBlur={(e) => e.target.value !== (s.email ?? "") && saveEmail(s.id, e.target.value)}
                  />
                </td>
                <td className="num">{s.codes}</td>
                <td className="num">{s.docs}</td>
                <td>
                  {r ? (
                    <span className="row-actions">
                      <a className="btn btn-secondary btn-sm" href={mailto(s.email, r.subject, r.body)} title={s.missing.map((m) => m.code).join(", ")}>
                        <Mail size={14} aria-hidden="true" /> {s.missing.length} {s.missing.length === 1 ? "prodotto" : "prodotti"}
                      </a>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Copia la richiesta"
                        onClick={async () => {
                          await navigator.clipboard.writeText(`${r.subject}\n\n${r.body}`).catch(() => undefined);
                          setCopied(s.id);
                          setTimeout(() => setCopied(null), 1500);
                        }}
                      >
                        {copied === s.id ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                    </span>
                  ) : (
                    <span className="small muted">niente</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
