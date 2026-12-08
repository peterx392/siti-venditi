"use client";

import { Check, Copy, Download, FileText, Link2, LoaderCircle, Mail, Send, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import {
  customerEmail,
  docState,
  itDate,
  KIND_LABEL,
  mailto,
  STATE_BADGE,
  supplierRequest,
  zipName,
  type Dispatch,
  type DocRow,
  type Line,
  type Supplier,
} from "@/lib/certificati";
import { downloadZip } from "@/lib/zip";

type Props = {
  customer: { id: string; name: string; email: string | null };
  company: string | null;
  lines: Line[];
  suppliers: Supplier[];
  dispatches: Dispatch[];
  period: "12m" | "tutto";
  noSetup: boolean;
};

type Draft = { id: string; link: string; expires: string; to: string; subject: string; body: string; docs: DocRow[]; sent: boolean };

const valid = (d: DocRow) => docState(d) !== "scaduto";

export function CustomerDocs({ customer, company, lines, suppliers, dispatches, period, noSetup }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<"novita" | "tutto">("novita");
  const [showSupplier, setShowSupplier] = useState(false);
  const [warnMissing, setWarnMissing] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const docsOf = (l: Line) => {
    const all = [...l.own, ...l.general].filter(valid);
    return mode === "novita" ? all.filter((d) => l.pending.includes(d.id)) : all;
  };
  const sendable = useMemo(() => lines.filter((l) => docsOf(l).length > 0), [lines, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const selected = picked ?? new Set(sendable.map((l) => l.key));
  const chosen = sendable.filter((l) => selected.has(l.key));
  const docCount = new Set(chosen.flatMap((l) => docsOf(l).map((d) => d.id))).size;
  const lacking = lines.filter((l) => l.status !== "pronto");
  const everSent = dispatches.some((d) => d.status === "inviato");

  function toggle(key: string) {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setPicked(next);
  }

  async function prepare() {
    setBusy("prepare");
    setMsg(null);
    const items = chosen.map((l) => ({ code: l.code, description: l.description, supplier: l.supplier?.name ?? null, document_ids: docsOf(l).map((d) => d.id) }));
    const res = await fetch("/api/app/invii", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer_id: customer.id, items, show_supplier: showSupplier }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; id?: string; link?: string; expires_at?: string };
    setBusy(null);
    if (!res.ok || !data.id || !data.link) return setMsg({ ok: false, text: data.error ?? "Non riuscito." });
    const { subject, body } = customerEmail({
      company,
      customer: customer.name,
      lines: chosen.map((l) => ({ ...l, own: docsOf(l).filter((d) => d.code), general: docsOf(l).filter((d) => !d.code), waiting: warnMissing && l.status !== "pronto" })),
      link: data.link,
      expires: data.expires_at ?? null,
      showSupplier,
      missing: warnMissing ? lacking.filter((l) => !chosen.includes(l)).length : 0,
      update: mode === "novita" && everSent,
    });
    const docs = [...new Map(chosen.flatMap((l) => docsOf(l)).map((d) => [d.id, d])).values()];
    setDraft({ id: data.id, link: data.link, expires: data.expires_at ?? "", to: customer.email ?? "", subject, body, docs, sent: false });
    track("invio_documenti_preparato", { prodotti: chosen.length, documenti: docs.length });
    router.refresh();
  }

  async function patchDispatch(id: string, action: "inviato" | "annulla" | "revoca") {
    setBusy(`${action}-${id}`);
    await fetch("/api/app/invii", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action }) });
    setBusy(null);
    if (action === "inviato") {
      track("invio_documenti_inviato", { prodotto: "inordine" });
      if (draft?.id === id) setDraft({ ...draft, sent: true });
      setPicked(null);
    }
    router.refresh();
  }

  async function copy(text: string, what: string) {
    await navigator.clipboard.writeText(text).catch(() => undefined);
    setCopied(what);
    setTimeout(() => setCopied(null), 1800);
  }

  async function zip(docs: DocRow[]) {
    setBusy("zip");
    const failed = await downloadZip(
      `Documenti ${customer.name}`,
      docs.map((d) => ({ name: zipName(d), url: `/api/app/documenti/${d.id}` })),
    );
    setBusy(null);
    if (failed) setMsg({ ok: false, text: `${failed} file non scaricati: riprova o aprili uno per uno dal link.` });
  }

  async function saveEmail(to: string) {
    await fetch("/api/app/clienti", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: customer.id, email: to }) });
    router.refresh();
  }

  async function assign(code: string, supplierId: string) {
    if (!supplierId) return;
    await fetch("/api/app/acquisti", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, supplier_id: supplierId }) });
    router.refresh();
  }

  async function override(key: string, supplierId: string) {
    await fetch("/api/app/clienti", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: customer.id, override: { key, supplier_id: supplierId || null } }),
    });
    router.refresh();
  }

  // Richieste ai fornitori per i prodotti senza documenti validi.
  const asks = useMemo(() => {
    const map = new Map<string, { supplier: Supplier; items: { code: string; description: string | null; expired: boolean }[] }>();
    for (const l of lacking) {
      if (!l.supplier) continue;
      const row = map.get(l.supplier.id) ?? { supplier: l.supplier, items: [] };
      row.items.push({ code: l.code, description: l.description, expired: l.status === "scaduto" });
      map.set(l.supplier.id, row);
    }
    return [...map.values()];
  }, [lacking]);
  const unknown = lines.filter((l) => !l.supplier);

  if (lines.length === 0) {
    return (
      <div className="app-empty">
        <h2 className="h3">Nessun prodotto venduto {period === "12m" ? "negli ultimi 12 mesi" : ""}</h2>
        <p>I prodotti arrivano dagli ordini confermati di questo cliente. {period === "12m" && <Link href="?periodo=tutto">Guarda tutto lo storico</Link>}</p>
      </div>
    );
  }

  return (
    <div className="stack">
      {noSetup && (
        <p className="alert alert-warn">
          Per abbinare fornitori e documenti servono gli acquisti e i documenti dei prodotti: li carichi in{" "}
          <Link href="/app/documenti">Fornitori e documenti</Link>.
        </p>
      )}
      {msg && (
        <p className={`alert ${msg.ok ? "alert-info" : "alert-warn"}`} role="status">
          {msg.text}
        </p>
      )}

      {/* Barra di invio: cosa parte, in un clic. */}
      <section className={`cert-bar ${chosen.length ? "" : "is-empty"}`} aria-label="Invio dei documenti">
        <div>
          <p className="cert-bar-count">
            {chosen.length ? (
              <>
                <strong>{chosen.length}</strong> {chosen.length === 1 ? "prodotto" : "prodotti"} · <strong>{docCount}</strong>{" "}
                {docCount === 1 ? "documento" : "documenti"} da mandare
              </>
            ) : mode === "novita" ? (
              "Nessun documento nuovo da mandare a questo cliente"
            ) : (
              "Nessun prodotto con documenti validi"
            )}
          </p>
          <div className="segmented cert-seg" role="group" aria-label="Quali documenti">
            <button type="button" aria-pressed={mode === "novita"} onClick={() => { setMode("novita"); setPicked(null); }}>
              Solo quelli mai mandati
            </button>
            <button type="button" aria-pressed={mode === "tutto"} onClick={() => { setMode("tutto"); setPicked(null); }}>
              Tutti i validi
            </button>
          </div>
        </div>
        <div className="cert-bar-opts">
          <label className="check small">
            <input type="checkbox" checked={showSupplier} onChange={(e) => setShowSupplier(e.target.checked)} /> Scrivi il produttore nella mail
          </label>
          {lacking.length > 0 && (
            <label className="check small">
              <input type="checkbox" checked={warnMissing} onChange={(e) => setWarnMissing(e.target.checked)} /> Avvisa che per {lacking.length === 1 ? "1 prodotto" : `${lacking.length} prodotti`} i documenti arriveranno più tardi
            </label>
          )}
        </div>
        <button type="button" className="btn btn-primary" disabled={!chosen.length || !!busy} onClick={prepare}>
          {busy === "prepare" ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />} Prepara la mail
        </button>
      </section>

      {draft && (
        <section className="card cert-draft" aria-label="Mail pronta">
          <div className="row-actions" style={{ justifyContent: "space-between" }}>
            <h2 className="h3" style={{ margin: 0 }}>
              {draft.sent ? "Segnata come inviata" : "La mail è pronta: controllala e mandala"}
            </h2>
            {draft.sent && <span className="badge badge-ok"><Check size={12} aria-hidden="true" /> inviata</span>}
          </div>
          <div className="field-row mt-24">
            <label className="field">
              A
              <input type="email" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} placeholder="email del cliente" />
              {draft.to && draft.to !== (customer.email ?? "") && (
                <button type="button" className="link-button small" onClick={() => saveEmail(draft.to)}>
                  Salva come email del cliente
                </button>
              )}
            </label>
            <label className="field">
              Oggetto
              <input value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
            </label>
          </div>
          <label className="field mt-24">
            Testo
            <textarea className="textarea-lg cert-body" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          </label>
          <div className="row-actions mt-24">
            <a className="btn btn-primary" href={mailto(draft.to, draft.subject, draft.body)} onClick={() => track("invio_documenti_posta_aperta", { prodotto: "inordine" })}>
              <Send size={16} aria-hidden="true" /> Apri nel programma di posta
            </a>
            <button type="button" className="btn btn-secondary" onClick={() => copy(`${draft.subject}\n\n${draft.body}`, "testo")}>
              <Copy size={16} aria-hidden="true" /> {copied === "testo" ? "Copiato" : "Copia il testo"}
            </button>
            <button type="button" className="btn btn-secondary" disabled={busy === "zip"} onClick={() => zip(draft.docs)}>
              {busy === "zip" ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />} Scarica i PDF (ZIP)
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => copy(draft.link, "link")}>
              <Link2 size={16} aria-hidden="true" /> {copied === "link" ? "Link copiato" : "Copia il link"}
            </button>
          </div>
          <p className="field-hint">
            Il link mostra al cliente solo questi documenti, in sola lettura, fino al {itDate(draft.expires)}. Se preferisci gli allegati, scarica lo ZIP e
            allegalo. Niente parte da solo: la mail la mandi tu.
          </p>
          {!draft.sent && (
            <button type="button" className="btn btn-secondary btn-block mt-24" disabled={!!busy} onClick={() => patchDispatch(draft.id, "inviato")}>
              <Check size={16} aria-hidden="true" /> Ho mandato la mail: segna come inviata
            </button>
          )}
        </section>
      )}

      <div className="table-wrap">
        <table className="tbl cert-table">
          <thead>
            <tr>
              <th aria-label="Scegli" />
              <th>Prodotto</th>
              <th>Ultima vendita</th>
              <th>Fornitore</th>
              <th>Documenti</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => {
              const send = docsOf(l);
              const all = [...l.own, ...l.general];
              return (
                <tr key={l.key} className={send.length ? "" : "is-muted"}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Includi ${l.code}`}
                      disabled={!send.length}
                      checked={!!send.length && selected.has(l.key)}
                      onChange={() => toggle(l.key)}
                    />
                  </td>
                  <td>
                    <span className="mono small">{l.code}</span>
                    <span className="cert-sub">{l.description ?? "—"}</span>
                  </td>
                  <td className="small">
                    {itDate(l.last)}
                    <span className="cert-sub muted">{l.orders === 1 ? "1 ordine" : `${l.orders} ordini`}</span>
                  </td>
                  <td className="small">
                    {l.supplier ? (
                      <>
                        {l.supplier.name}
                        {l.purchase?.purchase_date && <span className="cert-sub muted">acquisto del {itDate(l.purchase.purchase_date)}{l.purchase.lot ? ` · lotto ${l.purchase.lot}` : ""}</span>}
                        {l.others.length > 0 && <span className="cert-sub muted">comprato anche da {l.others.map((o) => o.name).join(", ")}</span>}
                        {l.others.length > 0 && (
                          <select className="cert-select" aria-label={`Cambia fornitore per ${l.code}`} value="" onChange={(e) => override(l.key, e.target.value)}>
                            <option value="">Cambia fornitore…</option>
                            {l.others.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </>
                    ) : (
                      <>
                      <span className="cert-sub muted">Non compare negli acquisti</span>
                      <select className="cert-select is-warn" aria-label={`Indica il fornitore di ${l.code}`} value="" onChange={(e) => assign(l.code, e.target.value)}>
                        <option value="">Indica il fornitore…</option>
                        {suppliers.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      </>
                    )}
                  </td>
                  <td>
                    {all.length === 0 ? (
                      <span className="badge badge-neutral">nessun documento</span>
                    ) : (
                      <span className="cert-chips">
                        {all.map((d) => {
                          const st = docState(d);
                          const isNew = l.pending.includes(d.id);
                          return (
                            <a
                              key={d.id}
                              href={`/api/app/documenti/${d.id}`}
                              target="_blank"
                              rel="noreferrer"
                              className={`cert-doc ${st !== "valido" ? STATE_BADGE[st] : ""}`}
                              title={`${d.name}${d.valid_until ? ` · valido fino al ${itDate(d.valid_until)}` : ""}`}
                            >
                              <FileText size={13} aria-hidden="true" />
                              {KIND_LABEL[d.kind]}
                              {!d.code && " (fornitore)"}
                              {st === "scaduto" ? " · scaduto" : st === "in_scadenza" ? " · scade" : isNew ? " · nuovo" : ""}
                            </a>
                          );
                        })}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted">
        Il fornitore è quello dell&apos;ultimo acquisto fatto prima della vendita: di solito è la merce che è partita.{" "}
        {period === "12m" ? <Link href="?periodo=tutto">Mostra tutto lo storico</Link> : <Link href="?">Solo ultimi 12 mesi</Link>}
      </p>

      {(asks.length > 0 || unknown.length > 0) && (
        <section className="card" aria-labelledby="mancano">
          <h2 className="h3" id="mancano" style={{ marginTop: 0 }}>
            Mancano documenti per {lacking.length} {lacking.length === 1 ? "prodotto" : "prodotti"}
          </h2>
          <p className="small muted">Una richiesta per fornitore, già scritta. Quando arrivano i PDF caricali in Fornitori e documenti.</p>
          <ul className="list-plain cert-asks">
            {asks.map((a) => {
              const r = supplierRequest({ company, supplier: a.supplier.name, items: a.items });
              return (
                <li key={a.supplier.id}>
                  <span>
                    <strong>{a.supplier.name}</strong>
                    <span className="cert-sub muted">{a.items.map((i) => i.code).join(", ")}</span>
                  </span>
                  <span className="row-actions">
                    <a className="btn btn-secondary btn-sm" href={mailto(a.supplier.email, r.subject, r.body)}>
                      <Mail size={14} aria-hidden="true" /> {a.supplier.email ? "Chiedi i documenti" : "Scrivi la richiesta"}
                    </a>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => copy(`${r.subject}\n\n${r.body}`, a.supplier.id)}>
                      <Copy size={14} aria-hidden="true" /> {copied === a.supplier.id ? "Copiata" : "Copia"}
                    </button>
                  </span>
                </li>
              );
            })}
            {unknown.length > 0 && (
              <li>
                <span className="small muted">
                  {unknown.length === 1 ? "1 prodotto non compare" : `${unknown.length} prodotti non compaiono`} negli acquisti: indica il fornitore nella tabella qui sopra.
                </span>
              </li>
            )}
          </ul>
        </section>
      )}

      {dispatches.length > 0 && (
        <section className="card" aria-labelledby="storico">
          <h2 className="h3" id="storico" style={{ marginTop: 0 }}>
            Invii a questo cliente
          </h2>
          <ul className="list-plain cert-history">
            {dispatches.map((d) => {
              const active = !d.revoked && (!d.expires_at || d.expires_at > new Date().toISOString());
              return (
                <li key={d.id}>
                  <span>
                    <strong>{itDate(d.sent_at ?? d.created_at)}</strong> · {d.items.length} {d.items.length === 1 ? "prodotto" : "prodotti"}, {d.document_ids.length}{" "}
                    {d.document_ids.length === 1 ? "documento" : "documenti"}
                    <span className="cert-sub muted">
                      {d.status === "inviato" ? "Mandata" : "Preparata, non segnata come inviata"} · link {active ? `attivo fino al ${itDate(d.expires_at)}` : d.revoked ? "revocato" : "scaduto"}
                    </span>
                  </span>
                  <span className="row-actions">
                    {d.status === "preparato" ? (
                      <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => patchDispatch(d.id, "inviato")}>
                        <Check size={14} aria-hidden="true" /> Segna inviata
                      </button>
                    ) : (
                      <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => patchDispatch(d.id, "annulla")}>
                        <Undo2 size={14} aria-hidden="true" /> Non inviata
                      </button>
                    )}
                    {active && (
                      <>
                        <a className="btn btn-ghost btn-sm" href={`/d/${d.token}`} target="_blank" rel="noreferrer">
                          Vedi come il cliente
                        </a>
                        <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => confirm("Revocare il link? Il cliente non potrà più aprirlo.") && patchDispatch(d.id, "revoca")}>
                          Revoca link
                        </button>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
