"use client";

import { ArrowRight, LoaderCircle, Sparkles, Upload, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { track } from "@vercel/analytics";

type A = { id: string; code: string; label: string };
type Item = {
  key: string;
  file: File;
  articleId: string;
  state: "attesa" | "leggo" | "fatto" | "errore";
  error?: string;
  result?: { id: string; completeness?: number; code?: string };
};

const MAX = 3_500_000;

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/** Codice articolo scritto nel nome del file ("SCH-SCT-6040.pdf" → articolo SCT-6040): vince il più lungo. */
function guess(name: string, articles: A[]): string {
  const n = ` ${name.toUpperCase().replace(/[^A-Z0-9]+/g, " ")} `;
  const c = name.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let best: A | null = null;
  for (const a of articles) {
    const k = a.code.toUpperCase();
    const kc = k.replace(/[^A-Z0-9]/g, "");
    if (kc.length < 3) continue;
    if ((n.includes(` ${k.replace(/[^A-Z0-9]+/g, " ")} `) || (kc.length >= 5 && c.includes(kc))) && (!best || k.length > best.code.length)) best = a;
  }
  return best?.id ?? "";
}

/**
 * Tante schede insieme: trascini i PDF dei fornitori, Dichiaro li legge uno dopo l'altro e aggiorna o crea i fascicoli.
 * L'articolo si riconosce dal codice nel nome del file; si può correggere prima di partire.
 */
export function BulkAnalyze({ articles }: { articles: A[] }) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [ownBrand, setOwnBrand] = useState(false);
  const [food, setFood] = useState(false);
  const [running, setRunning] = useState(false);
  const [stopped, setStopped] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  function add(list: FileList | null) {
    if (!list) return;
    const next = Array.from(list).map((file) => ({
      key: `${file.name}-${file.size}-${Math.random()}`,
      file,
      articleId: guess(file.name, articles),
      state: file.size > MAX ? ("errore" as const) : ("attesa" as const),
      error: file.size > MAX ? "Oltre 3,5 MB" : undefined,
    }));
    setItems((xs) => [...xs, ...next]);
    setStopped(null);
  }

  function set(key: string, patch: Partial<Item>) {
    setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  }

  async function run() {
    setRunning(true);
    setStopped(null);
    let done = 0;
    for (const it of items) {
      if (it.state !== "attesa") continue;
      set(it.key, { state: "leggo" });
      try {
        const data = await toBase64(it.file);
        const article = articles.find((a) => a.id === it.articleId);
        const res = await fetch("/api/app/analizza", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file: { name: it.file.name, type: it.file.type || "application/pdf", data },
            articleId: it.articleId || null,
            // Le risposte valgono per gli articoli nuovi; quelli esistenti tengono le loro.
            flags: article ? undefined : { own_brand: ownBrand, food_contact: food, reusable: false },
          }),
        });
        const d = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
        if (!res.ok || !d.id) {
          set(it.key, { state: "errore", error: d.error ?? "Lettura non riuscita" });
          // Limite del piano raggiunto: inutile continuare con gli altri file.
          if (res.status === 429 || res.status === 409) {
            setStopped(d.error ?? "Limite del piano raggiunto.");
            break;
          }
          continue;
        }
        set(it.key, { state: "fatto", result: { id: d.id } });
        done++;
      } catch {
        set(it.key, { state: "errore", error: "Connessione interrotta" });
      }
    }
    setRunning(false);
    if (done) {
      track("analisi_in_blocco", { schede: done });
      router.refresh();
    }
  }

  const waiting = items.filter((i) => i.state === "attesa").length;
  const finished = items.filter((i) => i.state === "fatto");

  return (
    <div className="stack">
      <label
        className={`dropzone dropzone-lg ${over ? "is-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
      >
        <Upload size={20} aria-hidden="true" />
        <span>
          <span className="strong">Trascina qui tutte le schede dei fornitori</span> o sceglile · PDF o foto · max 3,5 MB l&apos;una
        </span>
        <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.txt" onChange={(e) => add(e.target.files)} />
      </label>

      {items.length > 0 && (
        <>
          <div className="bulk-opts card">
            <p className="small strong" style={{ margin: 0 }}>Per gli articoli nuovi</p>
            <label className="check small">
              <input type="checkbox" checked={ownBrand} onChange={(e) => setOwnBrand(e.target.checked)} /> Hanno il mio marchio o quello di un mio cliente
            </label>
            <label className="check small">
              <input type="checkbox" checked={food} onChange={(e) => setFood(e.target.checked)} /> Vanno a contatto con alimenti
            </label>
          </div>
          <ul className="list-plain bulk-list">
            {items.map((it) => (
              <li key={it.key} className={`bulk-item is-${it.state}`}>
                <span className="bulk-name small">{it.file.name}</span>
                {it.state === "fatto" && it.result ? (
                  <span className="small strong">{articles.find((a) => a.id === it.result?.id)?.label ?? "Fascicolo creato"}</span>
                ) : (
                <select
                  className="bulk-select"
                  value={it.articleId}
                  aria-label={`Articolo per ${it.file.name}`}
                  disabled={it.state !== "attesa"}
                  onChange={(e) => set(it.key, { articleId: e.target.value })}
                >
                  <option value="">Nuovo articolo (dal documento)</option>
                  {articles.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
                )}
                <span className="bulk-state small">
                  {it.state === "attesa" && (
                    <button type="button" className="icon-btn" aria-label="Togli" onClick={() => setItems((xs) => xs.filter((x) => x.key !== it.key))}>
                      <X size={14} />
                    </button>
                  )}
                  {it.state === "leggo" && (
                    <>
                      <LoaderCircle size={16} className="spin" aria-hidden="true" /> leggo…
                    </>
                  )}
                  {it.state === "fatto" && it.result && (
                    <Link href={`/app/articoli/${it.result.id}`} className="link-arrow">
                      Fascicolo <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                  {it.state === "errore" && <span className="badge badge-err">{it.error}</span>}
                </span>
              </li>
            ))}
          </ul>
          {stopped && <p className="alert alert-warn">{stopped}</p>}
          <div className="row-actions">
            {(running || waiting > 0) && (
              <button type="button" className="btn btn-primary btn-lg" disabled={running} onClick={run}>
                {running ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}
                {running ? "Sto leggendo le schede…" : `Analizza ${waiting === 1 ? "1 scheda" : `${waiting} schede`}`}
              </button>
            )}
            {finished.length > 0 && !running && (
              <>
                <Link href="/app/articoli?filtro=vuoti" className={`btn ${waiting ? "btn-secondary" : "btn-primary btn-lg"}`}>
                  Vedi gli articoli con vuoti
                </Link>
                {!waiting && (
                  <Link href="/app/fornitori" className="btn btn-secondary btn-lg">
                    Chiedi ai fornitori quello che manca
                  </Link>
                )}
              </>
            )}
          </div>
          <p className="field-hint">
            Ogni scheda conta come un&apos;analisi del piano. Si legge una scheda alla volta: puoi lasciare la pagina aperta e fare altro.
          </p>
        </>
      )}
    </div>
  );
}
