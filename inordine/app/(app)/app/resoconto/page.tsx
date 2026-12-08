import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { PrintButton } from "@/components/app/PrintButton";
import { TrackOnce } from "@/components/app/Track";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { Alias, Order } from "@/lib/orders";
import { site } from "@/lib/site";

export const metadata = { title: "Resoconto del mese" };

/**
 * Resoconto del mese (leva fidelizzazione, esperimento E7 in docs/crescita.md): in una pagina stampabile quanto
 * lavoro ha tolto Inordine all'ufficio ordini, con il confronto sul mese prima. Solo numeri misurati dall'app;
 * l'unica stima (ore recuperate) dichiara i minuti per ordine usati, modificabili in Impostazioni.
 */

type Month = { y: number; m: number };
const key = ({ y, m }: Month) => `${y}-${String(m + 1).padStart(2, "0")}`;
const shift = ({ y, m }: Month, d: number): Month => ({ y: y + Math.floor((m + d) / 12), m: (((m + d) % 12) + 12) % 12 });
const start = ({ y, m }: Month) => new Date(Date.UTC(y, m, 1)).toISOString();
const label = (mo: Month) => new Date(Date.UTC(mo.y, mo.m, 1)).toLocaleDateString("it-IT", { month: "long", year: "numeric", timeZone: "UTC" });

function parseMonth(s: string | undefined, now: Month, first: Month): Month {
  const m = s?.match(/^(\d{4})-(\d{2})$/);
  if (!m) return now;
  const mo = { y: Number(m[1]), m: Number(m[2]) - 1 };
  if (mo.m < 0 || mo.m > 11 || key(mo) > key(now)) return now;
  // Prima dell'apertura dell'account non c'è niente da mostrare: si parte dal mese di attivazione.
  if (key(mo) < key(first)) return first;
  return mo;
}

function stats(orders: Order[], minutes: number) {
  const done = orders.filter((o) => o.status === "confermato" || o.status === "esportato");
  const lines = done.reduce((n, o) => n + o.lines.length, 0);
  const corrections = done.reduce((n, o) => n + (o.corrections ?? 0), 0);
  const waits = done.filter((o) => o.confirmed_at).map((o) => new Date(o.confirmed_at as string).getTime() - new Date(o.created_at).getTime());
  return {
    read: orders.length,
    done: done.length,
    lines,
    corrections,
    firstTime: lines ? Math.round(((lines - corrections) / lines) * 100) : null,
    hours: Math.round((done.length * Math.max(minutes - 1.5, 0)) / 6) / 10,
    medianWait: waits.length ? waits.sort((a, b) => a - b)[Math.floor(waits.length / 2)] : null,
    exported: orders.filter((o) => o.status === "esportato").length,
  };
}

function wait(ms: number | null) {
  if (ms === null) return "—";
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} min`;
  const h = Math.round(min / 6) / 10;
  return h < 24 ? `${h.toLocaleString("it-IT")} ore` : `${Math.round(h / 24)} giorni`;
}

function Delta({ now, before, unit = "", invert = false }: { now: number | null; before: number | null; unit?: string; invert?: boolean }) {
  if (now === null || before === null) return <span className="report-delta">primo mese</span>;
  const d = Math.round((now - before) * 10) / 10;
  if (d === 0) return <span className="report-delta">come il mese prima</span>;
  const good = invert ? d < 0 : d > 0;
  return (
    <span className={`report-delta ${good ? "is-up" : "is-down"}`}>
      {d > 0 ? "+" : ""}
      {d.toLocaleString("it-IT")}
      {unit} sul mese prima
    </span>
  );
}

const SOURCE_LABEL: Record<string, string> = { testo: "Testo incollato", email: "Email inoltrata", pdf: "PDF", foto: "Foto", file: "Excel, CSV o testo" };

export default async function Resoconto({ searchParams }: { searchParams: Promise<{ mese?: string }> }) {
  const { account } = await requireSubscriber("/app/resoconto");
  const today = new Date();
  const now: Month = { y: today.getUTCFullYear(), m: today.getUTCMonth() };
  const opened = new Date(account.created_at || today.toISOString());
  const first: Month = Number.isNaN(opened.getTime()) ? now : { y: opened.getUTCFullYear(), m: opened.getUTCMonth() };
  const mo = parseMonth((await searchParams).mese, now, first);
  const prev = shift(mo, -1);
  const next = shift(mo, 1);
  const [orders, aliases] = await Promise.all([
    select<Order>("io_orders", { account_id: account.id }, { gte: ["created_at", start(prev)], order: ["created_at", "desc"], limit: 5000 }),
    select<Alias>("io_aliases", { account_id: account.id }),
  ]);
  const inMonth = (iso: string, x: Month) => iso >= start(x) && iso < start(shift(x, 1));
  const cur = orders.filter((o) => inMonth(o.created_at, mo) && o.status !== "scartato");
  const old = orders.filter((o) => inMonth(o.created_at, prev) && o.status !== "scartato");
  const minutes = ((account.settings ?? {}) as { minutes_per_order?: number }).minutes_per_order ?? 7;
  const a = stats(cur, minutes);
  const b = stats(old, minutes);
  const learned = aliases.filter((x) => inMonth(x.created_at, mo)).length;

  // Clienti del mese: chi manda più ordini e quante righe vanno ancora corrette per ciascuno.
  const byCustomer = new Map<string, { orders: number; lines: number; corrections: number }>();
  for (const o of cur) {
    const name = o.customer_name ?? "Cliente non indicato";
    const row = byCustomer.get(name) ?? { orders: 0, lines: 0, corrections: 0 };
    row.orders += 1;
    row.lines += o.lines.length;
    row.corrections += o.corrections ?? 0;
    byCustomer.set(name, row);
  }
  const customers = [...byCustomer.entries()].sort((x, y) => y[1].orders - x[1].orders).slice(0, 10);

  const bySource = new Map<string, number>();
  for (const o of cur) bySource.set(o.source ?? "testo", (bySource.get(o.source ?? "testo") ?? 0) + 1);
  const sources = [...bySource.entries()].sort((x, y) => y[1] - x[1]);
  const maxSource = Math.max(1, ...sources.map((s) => s[1]));
  const company = account.company;
  const pro = account.plan === "pro";

  return (
    <>
      <TrackOnce event="resoconto_aperto" props={{ prodotto: "inordine" }} />
      <PageHead
        title={`Resoconto di ${label(mo)}`}
        intro="Quanto lavoro ha tolto Inordine all'ufficio ordini questo mese. Da girare al titolare: si stampa su un foglio."
        actions={<PrintButton />}
      />

      <nav className="report-months no-print" aria-label="Scegli il mese">
        {key(mo) > key(first) && (
          <Link href={`/app/resoconto?mese=${key(prev)}`} className="btn btn-ghost btn-sm">
            <ChevronLeft size={16} aria-hidden="true" /> {label(prev)}
          </Link>
        )}
        {key(mo) < key(now) && (
          <Link href={`/app/resoconto?mese=${key(next)}`} className="btn btn-ghost btn-sm">
            {label(next)} <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>

      <p className="report-print-head">
        {site.name} · {company ?? "Resoconto"} · {label(mo)}
      </p>

      {a.read === 0 ? (
        <div className="app-empty">
          <h2 className="h3">Nessun ordine in {label(mo)}</h2>
          <p>Il resoconto si compila da solo con gli ordini letti e confermati nel mese.</p>
          <Link href="/app/nuovo" className="btn btn-primary">Leggi un ordine</Link>
        </div>
      ) : (
        <>
          <section className="report-hero" aria-label="Il mese in tre numeri">
            <div>
              <p className="report-k">Ore recuperate (stima)</p>
              <p className="report-n">{a.hours.toLocaleString("it-IT")}</p>
              <Delta now={a.hours} before={old.length ? b.hours : null} unit=" ore" />
              <p className="report-note">
                {a.done} {a.done === 1 ? "ordine confermato" : "ordini confermati"} × ({minutes} min a mano − ~1,5 min a controllare). I minuti si cambiano in{" "}
                <Link href="/app/impostazioni">Impostazioni</Link>.
              </p>
            </div>
            <div>
              <p className="report-k">Righe giuste al primo colpo</p>
              <p className="report-n">{a.firstTime === null ? "—" : `${a.firstTime}%`}</p>
              <Delta now={a.firstTime} before={old.length ? b.firstTime : null} unit=" punti" />
              <p className="report-note">
                {a.lines - a.corrections} righe su {a.lines} confermate senza correzioni. Sale con la memoria dei clienti.
              </p>
            </div>
            <div>
              <p className="report-k">Dall&apos;arrivo alla conferma</p>
              <p className="report-n">{wait(a.medianWait)}</p>
              <Delta now={a.medianWait === null ? null : Math.round(a.medianWait / 60000)} before={b.medianWait === null || !old.length ? null : Math.round(b.medianWait / 60000)} unit=" min" invert />
              <p className="report-note">Tempo mediano tra l&apos;ordine letto e la conferma di una persona.</p>
            </div>
          </section>

          <div className="kpis">
            <div className="kpi">
              <p className="kpi-label">Ordini letti</p>
              <p className="kpi-value">{a.read}</p>
              <p className="kpi-note"><Delta now={a.read} before={old.length ? b.read : null} /></p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Confermati</p>
              <p className="kpi-value">{a.done}</p>
              <p className="kpi-note">{a.lines} righe</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Esportati nel gestionale</p>
              <p className="kpi-value">{a.exported}</p>
              <p className="kpi-note">CSV o Easyfatt</p>
            </div>
            <div className="kpi">
              <p className="kpi-label">Abbinamenti imparati</p>
              <p className="kpi-value">{learned}</p>
              <p className="kpi-note">{aliases.length} in memoria in tutto</p>
            </div>
          </div>

          <div className="report-grid">
            <section className="card" aria-labelledby="r-clienti">
              <h2 className="h3" id="r-clienti">Clienti del mese</h2>
              <div className="table-wrap mt-24">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th className="num">Ordini</th>
                      <th className="num">Righe</th>
                      <th className="num">Corrette a mano</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map(([name, r]) => (
                      <tr key={name}>
                        <td>{name}</td>
                        <td className="num">{r.orders}</td>
                        <td className="num">{r.lines}</td>
                        <td className="num">{r.corrections}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="small muted report-foot">
                Chi ha molte righe corrette a mano usa nomi suoi per gli articoli: ogni correzione confermata diventa memoria e il mese dopo scende.
              </p>
            </section>

            <section className="card" aria-labelledby="r-fonti">
              <h2 className="h3" id="r-fonti">Da dove arrivano</h2>
              <ul className="report-bars mt-24">
                {sources.map(([s, n]) => (
                  <li key={s}>
                    <span>{SOURCE_LABEL[s] ?? s}</span>
                    <span className="report-bar" aria-hidden="true">
                      <span style={{ width: `${Math.round((n / maxSource) * 100)}%` }} />
                    </span>
                    <span className="tabular">{n}</span>
                  </li>
                ))}
              </ul>
              {!bySource.has("email") && (
                <p className="small muted report-foot no-print">
                  {pro ? (
                    <>
                      Nessun ordine inoltrato via email questo mese. Crea l&apos;indirizzo di inoltro in <Link href="/app/impostazioni">Impostazioni</Link>: gli
                      ordini arrivano già letti, senza incollarli.
                    </>
                  ) : (
                    <>Con il piano Pro c&apos;è un indirizzo a cui inoltrare le email degli ordini: arrivano già letti, senza incollarli.</>
                  )}
                </p>
              )}
            </section>
          </div>
        </>
      )}
      <p className="small muted mt-32">
        Numeri calcolati dagli ordini di questo account. Gli ordini scartati non sono contati. Le ore recuperate sono una stima: dipendono dai minuti per
        ordine indicati in Impostazioni.
      </p>
    </>
  );
}
