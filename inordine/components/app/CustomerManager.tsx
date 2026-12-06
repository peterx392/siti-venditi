"use client";

import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type A = { id: string; phrase: string; code: string };
type C = { id: string; name: string; email: string | null; orders: number; aliases: A[] };

export function CustomerManager({ customers, general }: { customers: C[]; general: A[] }) {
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

  async function del(q: string) {
    await fetch(`/api/app/clienti?${q}`, { method: "DELETE" });
    router.refresh();
  }

  const Aliases = ({ list }: { list: A[] }) =>
    list.length === 0 ? (
      <p className="small muted">Nessuna correzione salvata.</p>
    ) : (
      <ul className="alias-list">
        {list.map((a) => (
          <li key={a.id}>
            <span className="small">&ldquo;{a.phrase}&rdquo;</span>
            <span className="mono small">→ {a.code}</span>
            <button type="button" className="icon-btn" aria-label="Dimentica questa correzione" onClick={() => del(`alias=${a.id}`)}>
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <div className="stack">
      <form className="card row-actions" onSubmit={add} style={{ alignItems: "flex-end" }}>
        <label className="field" style={{ flex: "1 1 220px" }}>Nome cliente<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="field" style={{ flex: "1 1 220px" }}>
          Email da cui ordina
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button className="btn btn-secondary">
          <Plus size={16} aria-hidden="true" /> Aggiungi cliente
        </button>
        {error && <p className="form-error" style={{ flexBasis: "100%" }}>{error}</p>}
      </form>

      {customers.length === 0 ? (
        <div className="app-empty">
          <h2 className="h3">Ancora nessun cliente</h2>
          <p>I clienti si creano da soli quando Inordine li riconosce in un ordine. Puoi anche aggiungerli qui.</p>
        </div>
      ) : (
        <div className="app-grid-2">
          {customers.map((c) => (
            <section key={c.id} className="card stack-sm">
              <div className="row-actions" style={{ justifyContent: "space-between" }}>
                <div>
                  <h2 className="h3" style={{ margin: 0 }}>{c.name}</h2>
                  <p className="small muted" style={{ margin: 0 }}>{c.email ?? "email non indicata"} · {c.orders} ordini</p>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => confirm(`Eliminare ${c.name} e le sue correzioni?`) && del(`cliente=${c.id}`)}>
                  Elimina
                </button>
              </div>
              <Aliases list={c.aliases} />
            </section>
          ))}
        </div>
      )}
      {general.length > 0 && (
        <section className="card">
          <h2 className="h3" style={{ marginTop: 0 }}>Correzioni valide per tutti</h2>
          <Aliases list={general} />
        </section>
      )}
    </div>
  );
}
