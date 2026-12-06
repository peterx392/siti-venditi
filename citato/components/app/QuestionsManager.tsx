"use client";

import { LoaderCircle, Plus, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Q = { id: string; text: string; active: boolean };

export function QuestionsManager({ questions, cap, hasProfile, business }: { questions: Q[]; cap: number; hasProfile: boolean; business: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!hasProfile) {
    return (
      <div className="app-empty">
        <h2 className="h3">Prima il profilo</h2>
        <p>Dalle informazioni sulla tua attività prepariamo le prime domande.</p>
        <Link href="/app/profilo" className="btn btn-primary">Completa il profilo</Link>
      </div>
    );
  }

  async function call(method: string, body?: object, q = "") {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/app/domande${q}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    setBusy(false);
    if (!res.ok) return setError(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Non riuscito.");
    router.refresh();
    return true;
  }

  const direct = (t: string) => business && t.toLowerCase().includes(business.toLowerCase());

  return (
    <div className="stack">
      <div className="row-actions" style={{ justifyContent: "space-between" }}>
        <p className="small muted" style={{ margin: 0 }}>{questions.length} di {cap} domande · {questions.filter((q) => q.active).length} attive</p>
        <button type="button" className="btn btn-secondary btn-sm" disabled={busy || questions.length >= cap} onClick={() => call("POST", { suggest: 5 })}>
          {busy ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />} Suggeriscine 5
        </button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <ul className="list-plain">
        {questions.map((q) => (
          <li key={q.id} className={`check-row ${q.active ? "" : "is-done"}`}>
            <input type="checkbox" checked={q.active} aria-label="Monitora questa domanda" onChange={(e) => call("PATCH", { id: q.id, active: e.target.checked })} />
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0 }}>{q.text}</p>
              {direct(q.text) && <p className="field-hint" style={{ margin: 0 }}>Domanda sul tuo nome: misura il tono, non la presenza.</p>}
            </div>
            <button type="button" className="icon-btn" aria-label="Elimina la domanda" onClick={() => call("DELETE", undefined, `?id=${q.id}`)}>
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>
      <form className="card row-actions" style={{ alignItems: "flex-end" }} onSubmit={async (e) => { e.preventDefault(); if (await call("POST", { text })) setText(""); }}>
        <label className="field" style={{ flex: "1 1 360px" }}>
          Nuova domanda
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Es. Dove mangio una buona pizza napoletana a Bergamo?" />
        </label>
        <button className="btn btn-secondary" disabled={busy || questions.length >= cap}><Plus size={16} aria-hidden="true" /> Aggiungi</button>
      </form>
    </div>
  );
}
