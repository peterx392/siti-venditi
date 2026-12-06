"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type A = { id: string; title: string; detail: string | null; impact: string | null; done: boolean };
const ORDER: Record<string, number> = { alto: 0, medio: 1, basso: 2 };

export function ActionsList({ actions }: { actions: A[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [showDone, setShowDone] = useState(false);
  const todo = actions.filter((a) => !a.done).sort((a, b) => (ORDER[a.impact ?? "medio"] ?? 1) - (ORDER[b.impact ?? "medio"] ?? 1));
  const done = actions.filter((a) => a.done);

  async function call(method: string, body?: object, q = "") {
    await fetch(`/api/app/azioni${q}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    router.refresh();
  }

  const Row = ({ a }: { a: A }) => (
    <li className={`check-row ${a.done ? "is-done" : ""}`}>
      <input type="checkbox" checked={a.done} aria-label="Fatto" onChange={(e) => call("PATCH", { id: a.id, done: e.target.checked })} />
      <div style={{ flex: 1 }}>
        <p className="check-title">{a.title}</p>
        {a.detail && <p className="small muted" style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>{a.detail}</p>}
      </div>
      {a.impact && <span className={`badge ${a.impact === "alto" ? "badge-ok" : "badge-neutral"}`}>impatto {a.impact}</span>}
      <button type="button" className="icon-btn" aria-label="Elimina" onClick={() => call("DELETE", undefined, `?id=${a.id}`)}><Trash2 size={16} /></button>
    </li>
  );

  return (
    <div className="stack">
      {todo.length === 0 ? (
        <div className="app-empty">
          <h2 className="h3">Niente da fare, per ora</h2>
          <p>Le azioni arrivano con ogni controllo. Puoi anche aggiungerne di tue.</p>
        </div>
      ) : (
        <ul className="list-plain">{todo.map((a) => <Row key={a.id} a={a} />)}</ul>
      )}
      <form className="card row-actions" style={{ alignItems: "flex-end" }} onSubmit={async (e) => { e.preventDefault(); if (title.trim()) { await call("POST", { title }); setTitle(""); } }}>
        <label className="field" style={{ flex: "1 1 360px" }}>Aggiungi un&apos;azione<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Es. Chiedere una recensione ai clienti abituali" /></label>
        <button className="btn btn-secondary"><Plus size={16} aria-hidden="true" /> Aggiungi</button>
      </form>
      {done.length > 0 && (
        <>
          <button type="button" className="btn btn-ghost btn-sm" style={{ justifySelf: "start" }} onClick={() => setShowDone((v) => !v)}>
            {showDone ? "Nascondi" : "Mostra"} le {done.length} fatte
          </button>
          {showDone && <ul className="list-plain">{done.map((a) => <Row key={a.id} a={a} />)}</ul>}
        </>
      )}
    </div>
  );
}
