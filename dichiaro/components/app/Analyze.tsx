"use client";

import { LoaderCircle, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FilePicker, type PickedFile } from "@/components/FilePicker";

type A = { id: string; label: string; own_brand: boolean; food_contact: boolean; reusable: boolean };

function YesNo({ label, hint, value, onChange }: { label: string; hint: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="field">
      {label}
      <div className="segmented" role="group" aria-label={label}>
        <button type="button" aria-pressed={value} onClick={() => onChange(true)}>Sì</button>
        <button type="button" aria-pressed={!value} onClick={() => onChange(false)}>No</button>
      </div>
      <span className="field-hint">{hint}</span>
    </div>
  );
}

export function Analyze({ articles, preselect, example }: { articles: A[]; preselect: string; example?: string }) {
  const router = useRouter();
  const pre = articles.find((a) => a.id === preselect);
  const [articleId, setArticleId] = useState(pre?.id ?? "");
  const [file, setFile] = useState<PickedFile | null>(null);
  const [text, setText] = useState(example ?? "");
  const [ownBrand, setOwnBrand] = useState(pre?.own_brand ?? false);
  const [food, setFood] = useState(pre?.food_contact ?? false);
  const [reusable, setReusable] = useState(pre?.reusable ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pick(id: string) {
    setArticleId(id);
    const a = articles.find((x) => x.id === id);
    if (a) {
      setOwnBrand(a.own_brand);
      setFood(a.food_contact);
      setReusable(a.reusable);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/app/analizza", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        file: file ? { name: file.name, type: file.type, data: file.data } : null,
        articleId: articleId || null,
        flags: { own_brand: ownBrand, food_contact: food, reusable },
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!res.ok || !data.id) {
      setBusy(false);
      return setError(data.error ?? "L'analisi non è riuscita.");
    }
    router.push(`/app/articoli/${data.id}?analizzato=1`);
    // Aggiorna anche il contatore "Schede analizzate" del menu (il layout non si ricarica con push).
    router.refresh();
  }

  return (
    <form className="app-grid-main" onSubmit={submit}>
      <section className="card stack">
        {example && (
          <p className="alert alert-info" style={{ margin: 0 }}>
            Scheda d&apos;esempio: fornitore e dati sono inventati, servono solo a vedere come nasce un fascicolo. Premi &quot;Analizza&quot; e poi elimina il
            fascicolo quando vuoi.
          </p>
        )}
        <div className="field">
          Documento del fornitore
          <FilePicker value={file} onChange={setFile} hint="PDF, foto o TXT · max 3,5 MB" />
        </div>
        <label className="field">
          Oppure incolla il testo
          <textarea className="textarea-lg" value={text} onChange={(e) => setText(e.target.value)} placeholder="Composizione, materiali, dichiarazioni del fornitore…" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="row-actions">
          <button className="btn btn-primary btn-lg" disabled={busy || (!file && !text.trim())}>
            {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}
            {busy ? "Sto leggendo il documento…" : "Analizza e aggiorna il fascicolo"}
          </button>
        </div>
      </section>
      <aside className="card stack-sm">
        <label className="field">
          Articolo
          <select value={articleId} onChange={(e) => pick(e.target.value)}>
            <option value="">Nuovo articolo (lo crea dal documento)</option>
            {articles.map((a) => (
              <option key={a.id} value={a.id}>{a.label}</option>
            ))}
          </select>
        </label>
        <YesNo label="Sull'imballaggio c'è il tuo marchio o quello di un tuo cliente?" hint="Chi fa fabbricare con il proprio nome o marchio è il fabbricante (art. 3)." value={ownBrand} onChange={setOwnBrand} />
        <YesNo label="Va a contatto con alimenti?" hint="Serve per la voce PFAS." value={food} onChange={setFood} />
        <YesNo label="È riutilizzabile?" hint="Cambia la conservazione: 10 anni invece di 5." value={reusable} onChange={setReusable} />
      </aside>
    </form>
  );
}
