import Link from "next/link";
import { PageHead } from "@/components/app/AppShell";
import { Analyze } from "@/components/app/Analyze";
import { BulkAnalyze } from "@/components/app/BulkAnalyze";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { Article } from "@/lib/fascicolo";
import { sampleSheet } from "@/lib/ppwr";

export const metadata = { title: "Analizza le schede" };

export default async function Analizza({ searchParams }: { searchParams: Promise<{ articolo?: string; esempio?: string; modo?: string }> }) {
  const { account } = await requireSubscriber("/app/analizza");
  const { articolo, esempio, modo } = await searchParams;
  const articles = await select<Article>("dc_articles", { account_id: account.id }, { order: ["code", "asc"], limit: 5000 });
  // Senza articolo preselezionato né esempio si parte dal caricamento di più schede: è il caso più comune.
  const bulk = modo === "tante" || (!articolo && !esempio && modo !== "una");
  return (
    <>
      <PageHead
        title="Analizza le schede"
        intro="Schede tecniche, dichiarazioni e certificati dei fornitori: Dichiaro le legge e aggiorna il fascicolo di ogni articolo."
      />
      <nav className="tabs" aria-label="Quante schede">
        <Link href="/app/analizza?modo=tante" className={`tab ${bulk ? "is-active" : ""}`}>
          Tante schede insieme
        </Link>
        <Link href={`/app/analizza?modo=una${articolo ? `&articolo=${articolo}` : ""}`} className={`tab ${bulk ? "" : "is-active"}`}>
          Una sola scheda
        </Link>
      </nav>
      {bulk ? (
        <BulkAnalyze articles={articles.map((a) => ({ id: a.id, code: a.code, label: `${a.code} · ${a.name}` }))} />
      ) : (
        <Analyze
          articles={articles.map((a) => ({ id: a.id, label: `${a.code} · ${a.name}`, own_brand: a.own_brand, food_contact: a.food_contact, reusable: a.reusable }))}
          preselect={articolo ?? ""}
          example={esempio ? sampleSheet : undefined}
        />
      )}
    </>
  );
}
