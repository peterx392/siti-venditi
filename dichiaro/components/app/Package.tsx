"use client";

import { Copy, Link2, LoaderCircle, Mail } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { track } from "@vercel/analytics";

type A = { id: string; code: string; name: string; supplier: string; completeness: number };

/**
 * Pacchetto per un cliente: scegli gli articoli che gli vendi, Dichiaro crea un solo link con lo stato di tutti
 * e scrive la mail. Nessun invio automatico: la mail si apre nel programma di posta.
 */
export function Package({ articles, canShare, company }: { articles: A[]; canShare: boolean; company: string | null }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [customer, setCustomer] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? articles.filter((a) => `${a.code} ${a.name} ${a.supplier}`.toLowerCase().includes(s)) : articles;
  }, [articles, q]);

  function toggle(id: string) {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPicked(next);
    setLink(null);
  }

  async function create() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/app/pacchetto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [...picked] }) });
    const d = (await res.json().catch(() => ({}))) as { error?: string; link?: string };
    setBusy(false);
    if (!res.ok || !d.link) return setError(d.error ?? "Non riuscito.");
    setLink(d.link);
    track("pacchetto_cliente_creato", { articoli: picked.size });
  }

  const chosen = articles.filter((a) => picked.has(a.id));
  const subject = `Documentazione PPWR degli imballaggi forniti${customer ? ` · ${customer}` : ""}`;
  const body = [
    "Buongiorno,",
    "",
    `come richiesto, le mandiamo lo stato della documentazione prevista dal Regolamento (UE) 2025/40 (PPWR) per ${chosen.length === 1 ? "l'imballaggio che le forniamo" : `i ${chosen.length} imballaggi che le forniamo`}:`,
    "",
    link ?? "[link]",
    "",
    ...chosen.map((a) => `• ${a.code} ${a.name}: ${a.completeness >= 100 ? "fascicolo completo" : `completezza del fascicolo ${a.completeness}%`}`),
    "",
    "Per ogni articolo trova le voci del fascicolo e i documenti disponibili. Gli aggiornamenti compaiono allo stesso link.",
    "",
    "Cordiali saluti,",
    company ?? "",
  ]
    .join("\n")
    .trim();
  const mailto = `mailto:${to.replace(/[^\w.+@-]/g, "")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  if (!canShare) {
    return (
      <div className="app-empty">
        <h2 className="h3">Il link per i clienti è nel piano Distributore Pro</h2>
        <p>Con il piano Pro mandi a un cliente un solo link con lo stato di tutti gli imballaggi che gli vendi, sempre aggiornato.</p>
        <Link href="/app/impostazioni" className="btn btn-primary">
          Vedi i piani
        </Link>
      </div>
    );
  }

  return (
    <div className="app-grid-main">
      <section className="stack-sm">
        <input className="search-input" type="search" placeholder={`Cerca tra ${articles.length} articoli`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cerca articoli" />
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th aria-label="Scegli" />
                <th>Articolo</th>
                <th>Fornitore</th>
                <th className="num">Fascicolo</th>
              </tr>
            </thead>
            <tbody>
              {list.slice(0, 400).map((a) => (
                <tr key={a.id} onClick={() => toggle(a.id)} className="pkg-pick">
                  <td>
                    <input type="checkbox" checked={picked.has(a.id)} onChange={() => toggle(a.id)} onClick={(e) => e.stopPropagation()} aria-label={`Includi ${a.code}`} />
                  </td>
                  <td>
                    <span className="strong">{a.code}</span>
                    <div className="small muted">{a.name}</div>
                  </td>
                  <td className="small">{a.supplier || "—"}</td>
                  <td className="num">{a.completeness}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <aside className="card stack-sm pkg-side">
        <h2 className="h3" style={{ margin: 0 }}>
          {picked.size ? `${picked.size} ${picked.size === 1 ? "articolo scelto" : "articoli scelti"}` : "Scegli gli articoli"}
        </h2>
        <label className="field">
          Cliente
          <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Es. Pastificio Rossi" />
        </label>
        <label className="field">
          Email del cliente
          <input type="email" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        {error && <p className="form-error">{error}</p>}
        {!link ? (
          <button type="button" className="btn btn-primary btn-block" disabled={!picked.size || busy} onClick={create}>
            {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Link2 size={18} aria-hidden="true" />} Crea il link per il cliente
          </button>
        ) : (
          <>
            <label className="field">
              Testo della mail
              <textarea rows={12} value={body} readOnly />
            </label>
            <a className="btn btn-primary btn-block" href={mailto} onClick={() => track("pacchetto_cliente_posta_aperta", { prodotto: "dichiaro" })}>
              <Mail size={18} aria-hidden="true" /> Apri nel programma di posta
            </a>
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={async () => {
                await navigator.clipboard.writeText(link).catch(() => undefined);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              <Copy size={16} aria-hidden="true" /> {copied ? "Link copiato" : "Copia solo il link"}
            </button>
            <a className="small" href={link} target="_blank" rel="noreferrer">
              Vedi la pagina come il cliente
            </a>
          </>
        )}
        <p className="field-hint">I fascicoli si aprono in sola lettura. Per togliere un articolo dal link disattiva la condivisione nel suo fascicolo.</p>
      </aside>
    </div>
  );
}
