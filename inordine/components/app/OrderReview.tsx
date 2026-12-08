"use client";

import { ArrowDown, ArrowRight, Check, Download, FileCheck2, LoaderCircle, Plus, RotateCcw, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Order, OrderLine } from "@/lib/orders";

type Item = { code: string; description: string; unit: string | null };

const CONF_CLASS = { alta: "", media: "is-mid", bassa: "is-low" } as const;

const needsCheck = (l: OrderLine) => !l.code || !l.qty || l.confidence !== "alta";

/** Posizione della frase della riga nel testo originale (prima uguale, poi senza maiuscole). */
function findInSource(source: string, phrase: string): [number, number] | null {
  const p = phrase.trim();
  if (p.length < 3) return null;
  let at = source.indexOf(p);
  if (at < 0) at = source.toLowerCase().indexOf(p.toLowerCase());
  return at < 0 ? null : [at, at + p.length];
}

export function OrderReview({
  order,
  catalog,
  customers,
  nextId = null,
  waiting = 0,
}: {
  order: Order;
  catalog: Item[];
  customers: { id: string; name: string }[];
  nextId?: string | null;
  waiting?: number;
}) {
  const router = useRouter();
  const byCode = useMemo(() => new Map(catalog.map((c) => [c.code, c])), [catalog]);
  const [lines, setLines] = useState<OrderLine[]>(order.lines);
  const [customerId, setCustomerId] = useState(order.customer_id ?? "");
  const [newCustomer, setNewCustomer] = useState(order.customer_id ? "" : order.customer_name ?? "");
  const [reference, setReference] = useState(order.reference ?? "");
  const [delivery, setDelivery] = useState(order.delivery ?? "");
  const [notes, setNotes] = useState(order.notes ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const locked = order.status !== "da_verificare";
  const doubts = lines.filter(needsCheck).length;
  // Revisione riga per riga (registro pattern: UiPath Validation Station): la riga attiva è evidenziata
  // nel testo originale e "Prossima da controllare" porta alla riga successiva ancora in dubbio.
  const [active, setActive] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const sourceRef = useRef<HTMLPreElement | null>(null);
  const markRef = useRef<HTMLElement | null>(null);
  const source = order.raw_excerpt ?? "";
  const span = active !== null && lines[active] ? findInSource(source, lines[active].raw) : null;

  useEffect(() => {
    const pre = sourceRef.current;
    const mark = markRef.current;
    if (pre && mark) pre.scrollTop = Math.max(0, mark.offsetTop - pre.offsetTop - 48);
  }, [span?.[0]]);

  function goNext() {
    const n = lines.length;
    for (let k = 1; k <= n; k++) {
      const i = ((active ?? -1) + k) % n;
      if (needsCheck(lines[i])) {
        setActive(i);
        const row = rowRefs.current[i];
        row?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
        row?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
        return;
      }
    }
  }

  function approve(i: number) {
    setLine(i, { confidence: "alta", reason: "Controllato da te." });
  }

  function setLine(i: number, patch: Partial<OrderLine>) {
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  }

  function setCode(i: number, code: string) {
    const item = byCode.get(code.trim());
    setLine(i, {
      code: item ? item.code : code.trim() || null,
      description: item?.description ?? null,
      unit: item?.unit ?? lines[i].unit,
      confidence: item ? "alta" : "bassa",
      reason: item ? (item.code === lines[i].ai_code ? lines[i].reason : "Scelto da te.") : "Codice non presente nel catalogo.",
    });
  }

  async function send(action: "save" | "confirm" | "discard" | "reopen") {
    setBusy(action);
    setError(null);
    const customer = customers.find((c) => c.id === customerId);
    const res = await fetch(`/api/app/ordini/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        lines,
        customer_id: customerId || null,
        customer_name: customer?.name ?? (newCustomer.trim() || order.customer_name),
        new_customer_name: !customerId && newCustomer.trim() ? newCustomer.trim() : null,
        reference: reference || null,
        delivery: delivery || null,
        notes: notes || null,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(null);
    if (!res.ok) return setError(data.error ?? "Non riuscito.");
    if (action === "discard") return router.push("/app/ordini");
    router.refresh();
  }

  // In revisione il testo originale sta in cima alla colonna di destra; a ordine confermato contano i download.
  const sourceCard = order.raw_excerpt ? (
    <details className="card review-source" open={!locked}>
      <summary className="strong small">Testo originale</summary>
      {!locked && <p className="field-hint">La riga che stai controllando è evidenziata qui.</p>}
      <pre className="raw-text" ref={sourceRef}>
        {span ? (
          <>
            {source.slice(0, span[0])}
            <mark className="raw-mark" ref={markRef}>
              {source.slice(span[0], span[1])}
            </mark>
            {source.slice(span[1])}
          </>
        ) : (
          source
        )}
      </pre>
    </details>
  ) : null;

  return (
    <div className="app-grid-main">
      <div className="stack">
        {!locked && lines.length > 0 && (
          <section className={`review-bar ${doubts ? "" : "is-done"}`} aria-label="Controllo delle righe">
            <div className="review-bar-text">
              <p className="review-bar-count" aria-live="polite">
                {doubts ? (
                  <>
                    <strong>{lines.length - doubts} di {lines.length}</strong> righe a posto · {doubts === 1 ? "ne resta 1" : `ne restano ${doubts}`} da controllare
                  </>
                ) : (
                  <>
                    <strong>{lines.length} di {lines.length}</strong> righe a posto · puoi confermare l&apos;ordine
                  </>
                )}
              </p>
              <p className="review-bar-hint">Le correzioni vengono ricordate per questo cliente.</p>
            </div>
            <div className="review-bar-seg" aria-hidden="true">
              {lines.map((l, i) => (
                <span key={i} className={`${needsCheck(l) ? "is-open" : "is-done"} ${active === i ? "is-active" : ""}`} />
              ))}
            </div>
            {doubts > 0 ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={goNext}>
                <ArrowDown size={16} aria-hidden="true" /> Prossima da controllare
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => send("confirm")}>
                {busy === "confirm" ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Check size={16} aria-hidden="true" />} Conferma ordine
              </button>
            )}
          </section>
        )}
        <div className="table-wrap">
          <table className="tbl tbl-cards tbl-fixed">
            {/* Larghezze esplicite per colonna (registro pattern: tabelle dati): l'unità non viene più tagliata. */}
            <colgroup>
              <col />
              <col className="col-code" />
              <col className="col-qty" />
              <col className="col-unit" />
              {!locked && <col className="col-act" />}
            </colgroup>
            <thead>
              <tr>
                <th>Scritto dal cliente</th>
                <th>Codice</th>
                <th className="num">Q.tà</th>
                <th>Unità</th>
                {!locked && <th aria-label="Azioni" />}
              </tr>
            </thead>
            <tbody>
              {lines.map((l, i) => {
                const warn = !locked && needsCheck(l);
                return (
                  <tr
                    key={i}
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    className={`${warn ? "is-warn" : ""} ${!locked && active === i ? "is-active" : ""}`}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                  >
                    <td>
                      <span className="small">{l.raw || <em className="muted">Riga aggiunta</em>}</span>
                      {!locked && (
                        <div className="mt-4">
                          <span className={`conf ${CONF_CLASS[l.confidence]}`} title={l.reason}>
                            {l.confidence === "alta" ? "Sicuro" : l.confidence === "media" ? "Da controllare" : "Da scegliere"}
                          </span>
                          {l.reason && <span className="field-hint"> · {l.reason}</span>}
                        </div>
                      )}
                      {!locked && l.alternatives.length > 0 && l.confidence !== "alta" && (
                        <div className="row-actions mt-4">
                          <span className="alt-label">Oppure intendeva:</span>
                          {l.alternatives.map((a) => {
                            const desc = byCode.get(a)?.description;
                            return (
                              <button
                                key={a}
                                type="button"
                                className="pill"
                                onClick={() => setCode(i, a)}
                                title={desc ? `${a} · ${desc}` : a}
                                aria-label={`Usa ${a}${desc ? `, ${desc}` : ""}`}
                              >
                                <span className="pill-code">{a}</span>
                                {desc && <span className="pill-desc">{desc}</span>}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {warn && l.code && l.qty ? (
                        <button type="button" className="btn btn-secondary btn-sm row-ok" onClick={() => approve(i)}>
                          <Check size={16} aria-hidden="true" /> Va bene così
                        </button>
                      ) : null}
                    </td>
                    <td className="wide" data-label="Codice">
                      {locked ? (
                        <strong className="mono">{l.code}</strong>
                      ) : (
                        <input list="catalogo-codici" value={l.code ?? ""} onChange={(e) => setCode(i, e.target.value)} aria-label="Codice articolo" />
                      )}
                      <div className="field-hint">{l.description ?? (l.code ? "Codice non trovato nel catalogo" : "Nessun articolo abbinato")}</div>
                    </td>
                    <td className="num" data-label="Quantità">
                      {locked ? (
                        l.qty
                      ) : (
                        <input
                          type="number"
                          step="any"
                          min={0}
                          value={l.qty ?? ""}
                          onChange={(e) => setLine(i, { qty: e.target.value === "" ? null : Number(e.target.value) })}
                          aria-label="Quantità"
                        />
                      )}
                    </td>
                    <td data-label="Unità">{locked ? l.unit : <input value={l.unit ?? ""} onChange={(e) => setLine(i, { unit: e.target.value })} aria-label="Unità" />}</td>
                    {!locked && (
                      <td>
                        <button type="button" className="icon-btn" aria-label="Elimina la riga" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <datalist id="catalogo-codici">
          {catalog.map((c) => (
            <option key={c.code} value={c.code}>{c.description}</option>
          ))}
        </datalist>
        {!locked && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ justifySelf: "start" }}
            onClick={() => setLines((ls) => [...ls, { raw: "", code: null, description: null, qty: null, unit: null, confidence: "bassa", reason: "", alternatives: [], ai_code: null }])}
          >
            <Plus size={16} aria-hidden="true" /> Aggiungi una riga
          </button>
        )}
      </div>

      <aside className="stack review-aside">
        {!locked && sourceCard}
        <section className="card stack-sm">
          <label className="field">
            Cliente
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} disabled={locked}>
              <option value="">Nuovo cliente</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          {!customerId && !locked && (
            <label className="field">
              Nome del nuovo cliente
              <input value={newCustomer} onChange={(e) => setNewCustomer(e.target.value)} placeholder="Es. Officine Rossi Srl" />
              <span className="field-hint">Lo salviamo alla conferma, con le correzioni di questo ordine.</span>
            </label>
          )}
          <label className="field">
            Riferimento del cliente
            <input value={reference} onChange={(e) => setReference(e.target.value)} disabled={locked} />
          </label>
          <label className="field">
            Consegna
            <input value={delivery} onChange={(e) => setDelivery(e.target.value)} disabled={locked} placeholder="AAAA-MM-GG o testo" />
          </label>
          <label className="field">
            Note
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} disabled={locked} rows={2} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          {!locked ? (
            <div className="stack-sm">
              <button type="button" className="btn btn-primary btn-block" disabled={!!busy} onClick={() => send("confirm")}>
                {busy === "confirm" ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Check size={18} aria-hidden="true" />} Conferma ordine
              </button>
              <div className="row-actions">
                <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => send("save")}>
                  {busy === "save" ? "Salvo…" : "Salva bozza"}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => send("discard")}>
                  <X size={16} aria-hidden="true" /> Scarta
                </button>
              </div>
            </div>
          ) : order.status === "scartato" ? (
            <button type="button" className="btn btn-secondary" onClick={() => send("reopen")}>
              <RotateCcw size={16} aria-hidden="true" /> Ripristina
            </button>
          ) : (
            <div className="stack-sm">
              {nextId && (
                <Link className="btn btn-primary btn-block" href={`/app/ordini/${nextId}`}>
                  Prossimo da verificare ({waiting}) <ArrowRight size={18} aria-hidden="true" />
                </Link>
              )}
              <a className={`btn ${nextId ? "btn-secondary" : "btn-primary"} btn-block`} href={`/api/app/ordini/${order.id}/export`} onClick={() => setTimeout(() => router.refresh(), 800)}>
                <Download size={18} aria-hidden="true" /> Scarica CSV
              </a>
              <a className="btn btn-secondary btn-block" href={`/api/app/ordini/${order.id}/export?formato=easyfatt`} onClick={() => setTimeout(() => router.refresh(), 800)}>
                Scarica XML per Easyfatt
              </a>
              {order.customer_id && (
                <Link className="btn btn-ghost btn-sm" href={`/app/clienti/${order.customer_id}`}>
                  <FileCheck2 size={16} aria-hidden="true" /> Documenti per questo cliente
                </Link>
              )}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => send("reopen")}>
                <RotateCcw size={16} aria-hidden="true" /> Riapri per modificare
              </button>
            </div>
          )}
        </section>
        {locked && sourceCard}
      </aside>
    </div>
  );
}
