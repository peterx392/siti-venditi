import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dbReady, get, select } from "@/lib/db";
import { STATUS_BADGE, STATUS_LABEL, type Article } from "@/lib/fascicolo";
import { KNOWLEDGE_DATE } from "@/lib/ppwr";

export const metadata: Metadata = { title: "Stato della documentazione PPWR", robots: { index: false, follow: false } };

/** Più fascicoli condivisi con un cliente in una pagina: stato di ogni articolo e link al fascicolo completo. */
export default async function Pacchetto({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  if (!dbReady()) notFound();
  const tokens = [...new Set(((await searchParams).t ?? "").split(".").filter((x) => /^[\w-]{8,40}$/.test(x)))].slice(0, 60);
  if (!tokens.length) notFound();
  const found = await select<Article & { account_id: string }>("dc_articles", { share_enabled: true }, { inList: ["share_token", tokens] });
  // Solo articoli dello stesso account: un link non mescola fascicoli di aziende diverse.
  const owner = found[0]?.account_id;
  const arts = found.filter((a) => a.account_id === owner).sort((a, b) => tokens.indexOf(a.share_token ?? "") - tokens.indexOf(b.share_token ?? ""));
  if (!arts.length) notFound();
  const account = await get<{ company: string | null }>("accounts", { id: owner });
  const avg = Math.round(arts.reduce((n, a) => n + a.completeness, 0) / arts.length);

  return (
    <section className="section page-top">
      <div className="container narrow">
        <p className="eyebrow">Documentazione PPWR condivisa{account?.company ? ` da ${account.company}` : ""}</p>
        <h1 className="h2">
          {arts.length} {arts.length === 1 ? "imballaggio" : "imballaggi"} · completezza media dei fascicoli {avg}%
        </h1>
        <p className="muted">Ogni riga apre il fascicolo dell&apos;articolo con le voci richieste dal Regolamento (UE) 2025/40 e i documenti disponibili.</p>
        <ul className="pkg-rows mt-32">
          {arts.map((a) => {
            const missing = a.checklist.filter((c) => c.status === "mancante").length;
            const verify = a.checklist.filter((c) => c.status === "da_verificare").length;
            return (
              <li key={a.id} className="pkg-row">
                <div>
                  <p className="strong" style={{ margin: 0 }}>
                    {a.code} · {a.name}
                  </p>
                  <p className="small muted" style={{ margin: "2px 0 0" }}>
                    Aggiornato il {new Date(a.updated_at ?? a.created_at).toLocaleDateString("it-IT")}
                    {missing ? ` · ${missing} ${missing === 1 ? "voce mancante" : "voci mancanti"}` : ""}
                    {verify ? ` · ${verify} da verificare` : ""}
                  </p>
                </div>
                <span className={`badge ${a.completeness >= 100 ? STATUS_BADGE.presente : missing ? STATUS_BADGE.mancante : STATUS_BADGE.da_verificare}`}>
                  {a.completeness >= 100 ? STATUS_LABEL.presente : `${a.completeness}%`}
                </span>
                <Link href={`/f/${a.share_token}`} className="link-arrow small">
                  Fascicolo <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="field-hint mt-48">
          Pagina generata con Dichiaro, che organizza la documentazione PPWR ma non certifica la conformità. Riferimenti verificati al {KNOWLEDGE_DATE}.
        </p>
      </div>
    </section>
  );
}
