"use client";

import { LoaderCircle, Plus, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { SampleCatalogButton } from "@/components/app/SampleCatalogButton";

type Item = { id: string; code: string; description: string; unit: string | null; keywords: string | null };

export function CatalogManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const [csv, setCsv] = useState("");
  const [replace, setReplace] = useState(false);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [item, setItem] = useState({ code: "", description: "", unit: "", keywords: "" });
  const [showImport, setShowImport] = useState(items.length === 0);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s ? items.filter((i) => `${i.code} ${i.description} ${i.keywords ?? ""}`.toLowerCase().includes(s)) : items;
    return list.slice(0, 300);
  }, [items, q]);

  async function post(body: object) {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/app/catalogo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => ({}))) as { error?: string; added?: number; skipped?: number };
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: data.error ?? "Non riuscito." });
    setMsg({ ok: true, text: `${data.added} articoli aggiunti${data.skipped ? `, ${data.skipped} saltati (doppi o senza descrizione)` : ""}.` });
    router.refresh();
    return true;
  }

  async function readFile(f: File | undefined) {
    if (!f) return;
    setCsv(await f.text());
  }

  async function del(id: string) {
    await fetch(`/api/app/catalogo?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="stack">
      {msg && <p className={`alert ${msg.ok ? "alert-info" : "alert-warn"}`} role="status">{msg.text}</p>}

      {showImport ? (
        <section className="card stack-sm">
          <h2 className="h3" style={{ margin: 0 }}>Importa da CSV</h2>
          <p className="small muted">
            Esporta il listino dal gestionale. Servono almeno due colonne: <strong>codice</strong> e <strong>descrizione</strong>. Facoltative: unità, confezione,
            sinonimi (i nomi che usano i clienti). Separatore punto e virgola, virgola o tabulazione.
          </p>
          <label className="dropzone">
            <Upload size={18} aria-hidden="true" />
            <span>Scegli il file CSV</span>
            <input type="file" accept=".csv,.txt,text/csv" hidden onChange={(e) => readFile(e.target.files?.[0])} />
          </label>
          <label className="field">
            Oppure incolla le righe
            <textarea className="textarea-lg" value={csv} onChange={(e) => setCsv(e.target.value)} placeholder={"codice;descrizione;unità\nNST-4850;Nastro PP trasparente 48 mm × 66 m;rotolo"} />
          </label>
          <label className="check">
            <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> Sostituisci tutto il catalogo attuale
          </label>
          <div className="row-actions">
            <button type="button" className="btn btn-primary" disabled={busy || !csv.trim()} onClick={async () => { if (await post({ csv, replace })) { setCsv(""); setShowImport(false); } }}>
              {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />} Importa
            </button>
            {items.length > 0 ? (
              <button type="button" className="btn btn-ghost" onClick={() => setShowImport(false)}>Annulla</button>
            ) : (
              <SampleCatalogButton label="Non ce l'hai ora? Usa il catalogo d'esempio" />
            )}
          </div>
        </section>
      ) : (
        <div className="row-actions" style={{ justifyContent: "space-between" }}>
          <input className="search-input" type="search" placeholder={`Cerca tra ${items.length} articoli`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cerca nel catalogo" />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowImport(true)}>
            <Upload size={16} aria-hidden="true" /> Importa CSV
          </button>
        </div>
      )}

      {items.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Codice</th>
                  <th>Descrizione</th>
                  <th>Unità</th>
                  <th>Sinonimi</th>
                  <th aria-label="Azioni" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => (
                  <tr key={i.id}>
                    <td className="mono">{i.code}</td>
                    <td>{i.description}</td>
                    <td>{i.unit ?? "—"}</td>
                    <td className="small muted">{i.keywords ?? ""}</td>
                    <td>
                      <button type="button" className="icon-btn" aria-label={`Elimina ${i.code}`} onClick={() => del(i.id)}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 300 && <p className="small muted">Mostro i primi 300: usa la ricerca per trovare gli altri.</p>}
          <form
            className="card"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await post({ item })) setItem({ code: "", description: "", unit: "", keywords: "" });
            }}
          >
            <h2 className="h3" style={{ marginTop: 0 }}>Aggiungi un articolo</h2>
            <div className="field-row">
              <label className="field">Codice<input required value={item.code} onChange={(e) => setItem({ ...item, code: e.target.value })} /></label>
              <label className="field">Unità<input value={item.unit} onChange={(e) => setItem({ ...item, unit: e.target.value })} /></label>
            </div>
            <label className="field mt-24">Descrizione<input required value={item.description} onChange={(e) => setItem({ ...item, description: e.target.value })} /></label>
            <label className="field mt-24">
              Sinonimi
              <input value={item.keywords} onChange={(e) => setItem({ ...item, keywords: e.target.value })} placeholder="es. scotch, nastro marrone" />
            </label>
            <button className="btn btn-secondary mt-24" disabled={busy}>
              <Plus size={16} aria-hidden="true" /> Aggiungi
            </button>
          </form>
        </>
      )}
    </div>
  );
}
