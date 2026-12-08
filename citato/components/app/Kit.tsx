"use client";

import { Check, ChevronDown, Copy, ExternalLink, LoaderCircle, Mail, MessageCircle, RefreshCw, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import { jsonLd, napBlock, reviewMessages, SCHEMA_TYPES, type KitItem, type Nap, type SiteCheck } from "@/lib/kit";
import type { Profile } from "@/lib/monitor";

async function patch(body: object) {
  const res = await fetch("/api/app/kit", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return res.ok;
}

async function generate<T>(type: string, extra: object = {}): Promise<{ data?: T; fallback?: boolean; error?: string }> {
  const res = await fetch("/api/app/kit/testi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, ...extra }) });
  const d = (await res.json().catch(() => ({}))) as { data?: T; fallback?: boolean; error?: string };
  if (!res.ok) return { error: d.error ?? "Non riuscito, riprova." };
  return d;
}

export function CopyButton({ text, label = "Copia", small = true }: { text: string; label?: string; small?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={`btn btn-secondary ${small ? "btn-sm" : ""}`}
      onClick={async () => {
        await navigator.clipboard.writeText(text).catch(() => undefined);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      {ok ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {ok ? "Copiato" : label}
    </button>
  );
}

/* ---------- Checklist ---------- */

export function Checklist({ items, done }: { items: KitItem[]; done: string[] }) {
  const router = useRouter();
  const [set, setSet] = useState(() => new Set(done));
  const [open, setOpen] = useState<string | null>(null);
  const groups = useMemo(() => {
    const m = new Map<string, KitItem[]>();
    for (const i of items) m.set(i.group ?? "", [...(m.get(i.group ?? "") ?? []), i]);
    return [...m];
  }, [items]);

  async function toggle(id: string) {
    const next = new Set(set);
    const on = !next.has(id);
    if (on) next.add(id);
    else next.delete(id);
    setSet(next);
    if (await patch({ toggle: { id, done: on } })) {
      if (on) track("kit_voce_fatta", { voce: id });
      router.refresh();
    } else setSet(set);
  }

  return (
    <div className="kit-groups">
      {groups.map(([g, list]) => (
        <section key={g || "_"} className="kit-group">
          {g && (
            <h3 className="kit-group-t">
              {g} <span className="muted">{list.filter((i) => set.has(i.id)).length}/{list.length}</span>
            </h3>
          )}
          <ul className="kit-list">
            {list.map((i) => {
              const isDone = set.has(i.id);
              const isOpen = open === i.id;
              return (
                <li key={i.id} className={`kit-item ${isDone ? "is-done" : ""}`}>
                  <button type="button" className="kit-check" aria-pressed={isDone} aria-label={isDone ? `Segna da fare: ${i.title}` : `Segna fatto: ${i.title}`} onClick={() => toggle(i.id)}>
                    {isDone && <Check size={16} aria-hidden="true" />}
                  </button>
                  <div className="kit-body">
                    <button type="button" className="kit-title" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i.id)}>
                      <span>
                        {i.title}
                        {i.key && !isDone && <span className="badge badge-neutral kit-key">conta di più</span>}
                      </span>
                      <ChevronDown size={16} aria-hidden="true" className="kit-chev" />
                    </button>
                    {isOpen && (
                      <div className="kit-detail">
                        <p>
                          <span className="strong">Perché conta.</span> {i.why}
                        </p>
                        {i.how && (
                          <p>
                            <span className="strong">Come si fa.</span> {i.how}
                          </p>
                        )}
                        <div className="row-actions">
                          {i.link && (
                            <a className="btn btn-secondary btn-sm" href={i.link.href} target="_blank" rel="noreferrer">
                              {i.link.label} <ExternalLink size={14} aria-hidden="true" />
                            </a>
                          )}
                          {i.source && (
                            <a className="small kit-src" href={i.source.url} target="_blank" rel="noreferrer">
                              Fonte: {i.source.title}
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ---------- Dati dell'attività ---------- */

const NAP_FIELDS: { k: keyof Nap; label: string; ph?: string; wide?: boolean; hint?: string }[] = [
  { k: "name", label: "Nome dell'attività", hint: "Esattamente come su insegna e documenti." },
  { k: "phone", label: "Telefono", ph: "+39 035 123 4567" },
  { k: "street", label: "Via e numero", ph: "Via Roma 12" },
  { k: "cap", label: "CAP", ph: "24121" },
  { k: "city", label: "Città", ph: "Bergamo" },
  { k: "province", label: "Provincia", ph: "BG" },
  { k: "email", label: "Email pubblica", ph: "info@..." },
  { k: "vat", label: "Partita IVA", ph: "01234567890" },
  { k: "hours", label: "Orari", ph: "lun-ven 9-13 15-19; sab 9-12", wide: true, hint: "Giorni e fasce separati da punto e virgola. I giorni di chiusura si possono omettere." },
  { k: "priceRange", label: "Fascia di prezzo", ph: "€€" },
  { k: "mapsLink", label: "Link alla scheda su Google Maps", ph: "https://maps.app.goo.gl/...", wide: true },
  { k: "instagram", label: "Instagram", ph: "@tuoprofilo" },
  { k: "facebook", label: "Facebook", ph: "facebook.com/tuapagina" },
  { k: "tiktok", label: "TikTok", ph: "@tuoprofilo" },
  { k: "linkedin", label: "LinkedIn", ph: "linkedin.com/company/..." },
  { k: "youtube", label: "YouTube", ph: "@tuocanale" },
];

export function NapTool({ initial, profile }: { initial: Nap; profile: Profile | null }) {
  const router = useRouter();
  const [n, setN] = useState<Nap>(initial);
  const [state, setState] = useState<"" | "salvo" | "salvato">("");
  const ld = jsonLd(profile, n);
  const block = napBlock(profile, n);
  const local = profile?.kind === "locale";

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setState("salvo");
    if (await patch({ nap: n })) {
      setState("salvato");
      track("kit_dati_salvati", { prodotto: "citato" });
      router.refresh();
      setTimeout(() => setState(""), 1800);
    } else setState("");
  }

  return (
    <div className="kit-two">
      <form className="card stack-sm" onSubmit={save}>
        <h2 className="h3" style={{ margin: 0 }}>I dati, una volta sola</h2>
        <label className="field">
          Tipo di attività per Google
          <select value={n.schemaType} onChange={(e) => setN({ ...n, schemaType: e.target.value })}>
            {SCHEMA_TYPES.map((t) => (
              <option key={t.label} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <div className="kit-fields">
          {NAP_FIELDS.filter((f) => local || !["priceRange", "mapsLink"].includes(f.k)).map((f) => (
            <label key={f.k} className={`field ${f.wide ? "kit-wide" : ""}`}>
              {f.label}
              <input value={n[f.k]} placeholder={f.ph} onChange={(e) => setN({ ...n, [f.k]: e.target.value })} />
              {f.hint && <span className="field-hint">{f.hint}</span>}
            </label>
          ))}
        </div>
        <button className="btn btn-primary" style={{ justifySelf: "start" }} disabled={state === "salvo"}>
          {state === "salvo" && <LoaderCircle size={18} className="spin" aria-hidden="true" />} {state === "salvato" ? "Salvato" : "Salva i dati"}
        </button>
      </form>
      <div className="stack-sm">
        <section className="card stack-sm">
          <div className="kit-head">
            <h2 className="h3" style={{ margin: 0 }}>Il blocco da copiare ovunque</h2>
            <CopyButton text={block} />
          </div>
          <pre className="kit-pre">{block || "Compila i dati a sinistra."}</pre>
          <p className="field-hint">Incollalo identico su sito, scheda Google, Facebook, Instagram e directory.</p>
        </section>
        <section className="card stack-sm">
          <div className="kit-head">
            <h2 className="h3" style={{ margin: 0 }}>Codice per il sito (JSON-LD)</h2>
            <CopyButton text={ld.code} label="Copia il codice" />
          </div>
          {ld.warnings.length > 0 && (
            <ul className="kit-warn small">
              {ld.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
          <pre className="kit-pre kit-code">{ld.code}</pre>
          <p className="field-hint">
            Va nella home, dentro &lt;head&gt; o in fondo alla pagina. Dopo averlo inserito controllalo con il{" "}
            <a href="https://search.google.com/test/rich-results" target="_blank" rel="noreferrer">
              test di Google
            </a>{" "}
            o con il{" "}
            <a href="https://validator.schema.org/" target="_blank" rel="noreferrer">
              validatore di schema.org
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

/* ---------- Recensioni ---------- */

export function ReviewTools({ nap, profile, hospitality }: { nap: Nap; profile: Profile | null; hospitality: boolean }) {
  const router = useRouter();
  const [link, setLink] = useState(nap.reviewLink);
  const [saved, setSaved] = useState(!!nap.reviewLink);
  const msgs = reviewMessages(profile, { ...nap, reviewLink: link });
  const [review, setReview] = useState({ text: "", stars: 5, author: "" });
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [fallback, setFallback] = useState(false);

  async function saveLink() {
    if (await patch({ nap: { reviewLink: link } })) {
      setSaved(true);
      router.refresh();
    }
  }

  async function write() {
    setBusy(true);
    setErr(null);
    const r = await generate<{ risposta: string }>("risposta", { review });
    setBusy(false);
    if (r.error) return setErr(r.error);
    setReply(r.data?.risposta ?? "");
    setFallback(!!r.fallback);
    track("kit_risposta_recensione", { stelle: review.stars });
  }

  return (
    <div className="kit-two">
      <section className="card stack-sm">
        <h2 className="h3" style={{ margin: 0 }}>Chiedi una recensione</h2>
        <label className="field">
          Il tuo link per le recensioni Google
          <span className="kit-inline">
            <input value={link} onChange={(e) => {
                setLink(e.target.value);
                setSaved(false);
              }} placeholder="https://g.page/r/..." />
            <button type="button" className="btn btn-secondary btn-sm" disabled={saved || !link.trim()} onClick={saveLink}>
              {saved ? "Salvato" : "Salva"}
            </button>
          </span>
          <span className="field-hint">Nella scheda Google: «Chiedi recensioni» › copia il link.</span>
        </label>
        {hospitality && (
          <p className="alert alert-info small">
            Ristorazione e turismo: dal 7 aprile 2026 valgono solo le recensioni di chi ha usufruito del servizio, entro 30 giorni e senza incentivi. Manda il
            messaggio subito dopo la visita.
          </p>
        )}
        {msgs.map((m) => (
          <div key={m.id} className="kit-msg">
            <div className="kit-head">
              <p className="strong small" style={{ margin: 0 }}>
                {m.label}
              </p>
              <span className="row-actions">
                <CopyButton text={m.subject ? `${m.subject}\n\n${m.text}` : m.text} />
                {m.id === "whatsapp" && (
                  <a className="btn btn-secondary btn-sm" href={`https://wa.me/?text=${encodeURIComponent(m.text)}`} target="_blank" rel="noreferrer">
                    <MessageCircle size={16} aria-hidden="true" /> WhatsApp
                  </a>
                )}
                {m.id === "email" && (
                  <a className="btn btn-secondary btn-sm" href={`mailto:?subject=${encodeURIComponent(m.subject ?? "")}&body=${encodeURIComponent(m.text)}`}>
                    <Mail size={16} aria-hidden="true" /> Email
                  </a>
                )}
              </span>
            </div>
            <pre className="kit-pre">{m.text}</pre>
          </div>
        ))}
        <p className="field-hint">Stesso messaggio per tutti i clienti, nessun premio in cambio: è quello che chiedono le regole di Google. Lo mandi tu, dal tuo telefono o dalla tua email.</p>
      </section>
      <section className="card stack-sm">
        <h2 className="h3" style={{ margin: 0 }}>Rispondi a una recensione</h2>
        <div className="kit-fields">
          <label className="field">
            Nome di chi l&apos;ha scritta
            <input value={review.author} onChange={(e) => setReview({ ...review, author: e.target.value })} placeholder="Es. Marta R." />
          </label>
          <label className="field">
            Stelle
            <select value={review.stars} onChange={(e) => setReview({ ...review, stars: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={s}>
                  {"★".repeat(s)} {s}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field">
          Testo della recensione
          <textarea rows={5} value={review.text} onChange={(e) => setReview({ ...review, text: e.target.value })} placeholder="Incolla qui la recensione" />
        </label>
        <button type="button" className="btn btn-primary" style={{ justifySelf: "start" }} disabled={busy} onClick={write}>
          {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />} Scrivi la risposta
        </button>
        {err && <p className="form-error">{err}</p>}
        {reply !== null && (
          <>
            <label className="field">
              Risposta (correggila come vuoi)
              <textarea rows={6} value={reply} onChange={(e) => setReply(e.target.value)} />
            </label>
            <div className="row-actions">
              <CopyButton text={reply} label="Copia la risposta" />
              {fallback && <span className="small muted">Bozza di base: l&apos;AI non era disponibile.</span>}
            </div>
          </>
        )}
        <p className="field-hint">Niente dati personali del cliente e mai sconti in cambio di una modifica: la risposta la leggono tutti.</p>
      </section>
    </div>
  );
}

/* ---------- Testi dei profili ---------- */

export function ProfileTexts({ fields, initial, at }: { fields: { id: string; label: string; max: number }[]; initial: Record<string, string> | null; at: string | null }) {
  const [data, setData] = useState<Record<string, string> | null>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setErr(null);
    const r = await generate<Record<string, string>>("profili");
    setBusy(false);
    if (r.error) return setErr(r.error);
    setData(r.data ?? null);
    track("kit_testi_profili", { prodotto: "citato" });
  }

  return (
    <section className="card stack-sm">
      <div className="kit-head">
        <div>
          <h2 className="h3" style={{ margin: 0 }}>Testi dei profili, già scritti</h2>
          <p className="small muted" style={{ margin: "4px 0 0" }}>
            {data && at ? `Scritti il ${new Date(at).toLocaleDateString("it-IT")}. Correggili prima di incollarli.` : "Nome, bio e descrizioni con le parole che usano i tuoi clienti, nei limiti di ogni piattaforma."}
          </p>
        </div>
        <button type="button" className={`btn ${data ? "btn-secondary" : "btn-primary"}`} disabled={busy} onClick={run}>
          {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : data ? <RefreshCw size={16} aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}{" "}
          {data ? "Riscrivi" : "Scrivi i testi"}
        </button>
      </div>
      {err && <p className="form-error">{err}</p>}
      {data &&
        fields.map((f) => (
          <EditableText key={f.id} label={f.label} max={f.max} value={data[f.id] ?? ""} />
        ))}
    </section>
  );
}

function EditableText({ label, max, value }: { label: string; max: number; value: string }) {
  const [v, setV] = useState(value);
  const over = v.length > max;
  return (
    <div className="kit-msg">
      <div className="kit-head">
        <p className="strong small" style={{ margin: 0 }}>
          {label}{" "}
          <span className={`tabular ${over ? "kit-over" : "muted"}`}>
            {v.length}/{max}
          </span>
        </p>
        <CopyButton text={v} />
      </div>
      <textarea className="kit-area" rows={Math.min(8, Math.max(2, Math.ceil(v.length / 80)))} value={v} onChange={(e) => setV(e.target.value)} />
    </div>
  );
}

/* ---------- FAQ del sito e idee video ---------- */

type Faq = { domanda: string; risposta: string };
type Video = { titolo: string; gancio: string; cosa_mostrare: string; didascalia: string };

export function Drafts({ type, initial, at }: { type: "faq" | "video"; initial: Faq[] | Video[] | null; at: string | null }) {
  const [data, setData] = useState<Faq[] | Video[] | null>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const faq = type === "faq";

  async function run() {
    setBusy(true);
    setErr(null);
    const r = await generate<Faq[] | Video[]>(type);
    setBusy(false);
    if (r.error) return setErr(r.error);
    setData(r.data ?? null);
    track(faq ? "kit_faq_scritte" : "kit_idee_video", { prodotto: "citato" });
  }

  const all = faq
    ? (data as Faq[] | null)?.map((f) => `${f.domanda}\n${f.risposta}`).join("\n\n") ?? ""
    : (data as Video[] | null)?.map((v) => `${v.titolo}\nGancio: ${v.gancio}\nCosa mostrare: ${v.cosa_mostrare}\nDidascalia: ${v.didascalia}`).join("\n\n") ?? "";

  return (
    <section className="card stack-sm">
      <div className="kit-head">
        <div>
          <h2 className="h3" style={{ margin: 0 }}>{faq ? "Risposte per la pagina di domande frequenti" : "Idee video dalle domande dei clienti"}</h2>
          <p className="small muted" style={{ margin: "4px 0 0" }}>
            {faq
              ? "Partono dalle domande che monitori, prima quelle in cui oggi non compari. La prima frase risponde subito: è il formato che le AI citano più volentieri."
              : "Reels, TikTok e Shorts che rispondono a una ricerca vera: la parola chiave si dice nei primi secondi e si ripete in didascalia."}
          </p>
        </div>
        <button type="button" className={`btn ${data ? "btn-secondary" : "btn-primary"}`} disabled={busy} onClick={run}>
          {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : data ? <RefreshCw size={16} aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}{" "}
          {data ? "Riscrivi" : faq ? "Scrivi le risposte" : "Proponi i video"}
        </button>
      </div>
      {err && <p className="form-error">{err}</p>}
      {data && (
        <>
          <ol className="kit-drafts">
            {faq
              ? (data as Faq[]).map((f, i) => (
                  <li key={i}>
                    <p className="strong">{f.domanda}</p>
                    <p>{f.risposta}</p>
                  </li>
                ))
              : (data as Video[]).map((v, i) => (
                  <li key={i}>
                    <p className="strong">{v.titolo}</p>
                    <p>
                      <span className="kit-label">Primi 3 secondi</span> {v.gancio}
                    </p>
                    <p>
                      <span className="kit-label">Cosa mostrare</span> {v.cosa_mostrare}
                    </p>
                    <p>
                      <span className="kit-label">Didascalia</span> {v.didascalia}
                    </p>
                  </li>
                ))}
          </ol>
          <div className="row-actions">
            <CopyButton text={all} label="Copia tutto" small={false} />
            {at && <span className="small muted">Scritte il {new Date(at).toLocaleDateString("it-IT")}</span>}
          </div>
        </>
      )}
    </section>
  );
}

/* ---------- Controllo del sito ---------- */

export function SiteTool({ initial, website }: { initial: SiteCheck | null; website: string | null }) {
  const router = useRouter();
  const [site, setSite] = useState<SiteCheck | null>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/app/kit/sito", { method: "POST" });
    const d = (await res.json().catch(() => ({}))) as { site?: SiteCheck; error?: string };
    setBusy(false);
    if (!res.ok || !d.site) return setErr(d.error ?? "Controllo non riuscito.");
    setSite(d.site);
    track("kit_sito_controllato", { punteggio: d.site.score });
    router.refresh();
  }

  const failed = site?.checks.filter((c) => !c.ok) ?? [];
  const passed = site?.checks.filter((c) => c.ok) ?? [];

  return (
    <section className="card stack-sm">
      <div className="kit-head">
        <div>
          <h2 className="h3" style={{ margin: 0 }}>{site ? `Sito · ${site.score}/100` : "Controllo tecnico del sito"}</h2>
          <p className="small muted" style={{ margin: "4px 0 0" }}>
            {site
              ? `${site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")} · controllato il ${new Date(site.at).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" })}`
              : website
                ? "19 verifiche su indicizzazione, bot delle AI, dati strutturati, contatti, social e velocità. Non consuma i controlli del piano."
                : "Aggiungi il sito nel profilo dell'attività per controllarlo."}
          </p>
        </div>
        <button type="button" className={`btn ${site ? "btn-secondary" : "btn-primary"}`} disabled={busy || !website} onClick={run}>
          {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <RefreshCw size={16} aria-hidden="true" />} {site ? "Ricontrolla ora" : "Controlla il sito"}
        </button>
      </div>
      {err && <p className="form-error">{err}</p>}
      {site && (
        <>
          {failed.length > 0 ? (
            <ul className="kit-checks">
              {failed.map((c) => (
                <li key={c.id}>
                  <span className="badge badge-warn">Da sistemare</span>
                  <div>
                    <p className="strong" style={{ margin: 0 }}>
                      {c.label} {c.group && <span className="small muted">· {c.group}</span>}
                    </p>
                    <p className="small muted" style={{ margin: "2px 0 0" }}>
                      {c.detail}
                    </p>
                    {c.fix && <p className="small" style={{ margin: "6px 0 0" }}>{c.fix}</p>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="alert alert-info">Tutti i controlli superati.</p>
          )}
          {passed.length > 0 && (
            <details className="kit-passed">
              <summary className="small">{passed.length} controlli superati</summary>
              <ul className="list-plain small">
                {passed.map((c) => (
                  <li key={c.id}>
                    <Check size={14} aria-hidden="true" /> {c.label} <span className="muted">· {c.detail}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}
