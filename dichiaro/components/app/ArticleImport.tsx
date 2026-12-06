"use client";

import { Plus, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ArticleImport() {
  const router = useRouter();
  const [open, setOpen] = useState<"" | "uno" | "csv">("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [csv, setCsv] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function send(body: object) {
    const res = await fetch("/api/app/articoli", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = (await res.json().catch(() => ({}))) as { error?: string; added?: number; skipped?: number };
    if (!res.ok) return setMsg(d.error ?? "Non riuscito.");
    setMsg(`${d.added} articoli aggiunti${d.skipped ? `, ${d.skipped} già presenti o oltre il limite` : ""}.`);
    setOpen("");
    setCode("");
    setName("");
    setCsv("");
    router.refresh();
  }

  return (
    <div className="stack-sm" style={{ justifyItems: "end" }}>
      <div className="row-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(open === "uno" ? "" : "uno")}>
          <Plus size={16} aria-hidden="true" /> Nuovo articolo
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(open === "csv" ? "" : "csv")}>
          <Upload size={16} aria-hidden="true" /> Importa elenco
        </button>
      </div>
      {msg && <p className="small muted" role="status">{msg}</p>}
      {open === "uno" && (
        <form className="card stack-sm" style={{ width: "min(100%, 420px)" }} onSubmit={(e) => { e.preventDefault(); send({ code, name }); }}>
          <label className="field">Codice<input required value={code} onChange={(e) => setCode(e.target.value)} /></label>
          <label className="field">Nome<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Scatola cartone doppia onda 60×40×40" /></label>
          <button className="btn btn-primary btn-sm">Crea il fascicolo</button>
        </form>
      )}
      {open === "csv" && (
        <form className="card stack-sm" style={{ width: "min(100%, 480px)" }} onSubmit={(e) => { e.preventDefault(); send({ csv }); }}>
          <label className="field">
            Una riga per articolo: codice; nome; fornitore
            <textarea className="textarea-lg" value={csv} onChange={(e) => setCsv(e.target.value)} placeholder={"SCT-6040;Scatola doppia onda 60×40×40;Cartotecnica Esempio\nNST-4850;Nastro PP trasparente 48 mm;Nastri Srl"} />
          </label>
          <label className="dropzone">
            <Upload size={16} aria-hidden="true" /> Oppure scegli un file CSV
            <input type="file" accept=".csv,.txt" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setCsv(await f.text()); }} />
          </label>
          <button className="btn btn-primary btn-sm" disabled={!csv.trim()}>Importa</button>
        </form>
      )}
    </div>
  );
}
