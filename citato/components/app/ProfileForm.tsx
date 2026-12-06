"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type F = { business: string; kind: string; city: string; sector: string; website: string; description: string; competitors: string };

export function ProfileForm({ initial, isNew }: { initial: F; isNew: boolean }) {
  const router = useRouter();
  const [f, setF] = useState<F>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/app/profilo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = (await res.json().catch(() => ({}))) as { error?: string; first?: boolean };
    setBusy(false);
    if (!res.ok) return setMsg(d.error ?? "Non riuscito.");
    if (d.first) return router.push("/app/domande");
    setMsg("Salvato.");
    router.refresh();
  }

  return (
    <form className="card stack" onSubmit={save} style={{ maxWidth: 760 }}>
      <div className="field-row">
        <label className="field">Nome dell&apos;attività o del marchio<input required value={f.business} onChange={set("business")} placeholder="Es. Pizzeria Da Gino" /></label>
        <label className="field">
          Tipo
          <select value={f.kind} onChange={set("kind")}>
            <option value="locale">Attività locale</option>
            <option value="brand">Brand / e-commerce</option>
            <option value="b2b">Azienda B2B</option>
          </select>
        </label>
      </div>
      <div className="field-row">
        <label className="field">Settore<input required value={f.sector} onChange={set("sector")} placeholder="Es. pizzeria, cosmetica naturale, imballaggi industriali" /></label>
        <label className="field">Città o zona<input value={f.city} onChange={set("city")} placeholder="Es. Bergamo" /></label>
      </div>
      <label className="field">Sito web<input value={f.website} onChange={set("website")} placeholder="www.tuosito.it" /></label>
      <label className="field">
        In due righe, cosa fai e per chi
        <textarea rows={3} value={f.description} onChange={set("description")} />
      </label>
      <label className="field">
        Concorrenti che vuoi tenere d&apos;occhio
        <input value={f.competitors} onChange={set("competitors")} placeholder="Separati da virgola" />
      </label>
      {msg && <p className="small" role="status">{msg}</p>}
      <button className="btn btn-primary" style={{ justifySelf: "start" }} disabled={busy}>
        {busy && <LoaderCircle size={18} className="spin" aria-hidden="true" />} {isNew ? "Salva e prepara le domande" : "Salva"}
      </button>
    </form>
  );
}
