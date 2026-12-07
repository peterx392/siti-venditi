"use client";

import { LoaderCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FilePicker, type PickedFile } from "@/components/FilePicker";
import { SampleCatalogButton } from "@/components/app/SampleCatalogButton";

export function NewOrder({
  customers,
  hasCatalog,
  initialText = "",
}: {
  customers: { id: string; name: string }[];
  hasCatalog: boolean;
  initialText?: string;
}) {
  const router = useRouter();
  const [text, setText] = useState(initialText);
  const [file, setFile] = useState<PickedFile | null>(null);
  const [customerId, setCustomerId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!hasCatalog) {
    return (
      <div className="app-empty">
        <h2 className="h3">Prima serve un catalogo</h2>
        <p>
          Inordine abbina ogni riga dell&apos;ordine ai tuoi codici articolo. Carica il listino esportato dal gestionale, oppure prova subito con il
          catalogo d&apos;esempio e un ordine scritto come lo scrivono i clienti.
        </p>
        <div className="row-actions">
          <Link href="/app/catalogo" className="btn btn-primary">Carica il catalogo</Link>
          <SampleCatalogButton then="/app/nuovo?esempio=1" />
        </div>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/app/ordini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, file: file ? { name: file.name, type: file.type, data: file.data } : null, customerId: customerId || null }),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!res.ok || !data.id) {
      setBusy(false);
      return setError(data.error ?? "La lettura non è riuscita. Riprova.");
    }
    router.push(`/app/ordini/${data.id}`);
    // Il layout dell'app (contatore "Ordini letti") non si ricarica con push: lo aggiorniamo.
    router.refresh();
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <label className="field">
        Testo dell&apos;ordine
        <textarea
          className="textarea-lg"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"Incolla qui l'email o il messaggio, anche con saluti e firma.\nEs.: Buongiorno, ci servono 120 rotoli del solito nastro trasparente e 2 cartoni di film da 23..."}
        />
      </label>
      <div className="field">
        Oppure un file
        <FilePicker value={file} onChange={setFile} hint="PDF, foto (JPG, PNG, WEBP), CSV o TXT · max 3,5 MB" />
      </div>
      <label className="field">
        Cliente
        <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">Riconoscilo dall&apos;ordine</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <span className="field-hint">Se scegli il cliente, Inordine usa le correzioni già fatte sui suoi ordini.</span>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="row-actions">
        <button className="btn btn-primary btn-lg" disabled={busy || (!text.trim() && !file)}>
          {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}
          {busy ? "Sto leggendo l'ordine…" : "Leggi l'ordine"}
        </button>
        <span className="small muted">Niente va nel gestionale finché non confermi.</span>
      </div>
    </form>
  );
}
