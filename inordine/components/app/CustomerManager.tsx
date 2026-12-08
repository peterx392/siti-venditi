"use client";

import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type A = { id: string; phrase: string; code: string };

/** Lista di correzioni salvate (memoria degli abbinamenti), con il pulsante per dimenticarne una. */
export function AliasList({ list }: { list: A[] }) {
  const router = useRouter();
  async function del(id: string) {
    await fetch(`/api/app/clienti?alias=${id}`, { method: "DELETE" });
    router.refresh();
  }
  if (list.length === 0) return <p className="small muted">Nessuna correzione salvata.</p>;
  return (
    <ul className="alias-list">
      {list.map((a) => (
        <li key={a.id}>
          <span className="small">&ldquo;{a.phrase}&rdquo;</span>
          <span className="mono small">→ {a.code}</span>
          <button type="button" className="icon-btn" aria-label="Dimentica questa correzione" onClick={() => del(a.id)}>
            <X size={14} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function CustomerManager({ empty, general }: { empty: boolean; general: A[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/app/clienti", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email }) });
    if (!res.ok) return setError(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Non riuscito.");
    setName("");
    setEmail("");
    setError(null);
    router.refresh();
  }

  return (
    <div className="stack mt-32">
      {empty && (
        <div className="app-empty">
          <h2 className="h3">Ancora nessun cliente</h2>
          <p>I clienti si creano da soli quando confermi un ordine con un cliente nuovo. Puoi anche aggiungerli qui.</p>
        </div>
      )}
      <form className="card row-actions" onSubmit={add} style={{ alignItems: "flex-end" }}>
        <label className="field" style={{ flex: "1 1 220px" }}>
          Nome cliente
          <input required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field" style={{ flex: "1 1 220px" }}>
          Email (ordini e documenti)
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button className="btn btn-secondary">
          <Plus size={16} aria-hidden="true" /> Aggiungi cliente
        </button>
        {error && <p className="form-error" style={{ flexBasis: "100%" }}>{error}</p>}
      </form>
      {general.length > 0 && (
        <section className="card">
          <h2 className="h3" style={{ marginTop: 0 }}>Correzioni valide per tutti i clienti</h2>
          <AliasList list={general} />
        </section>
      )}
    </div>
  );
}
