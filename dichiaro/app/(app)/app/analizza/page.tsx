import { PageHead } from "@/components/app/AppShell";
import { Analyze } from "@/components/app/Analyze";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { Article } from "@/lib/fascicolo";
import { sampleSheet } from "@/lib/ppwr";

export const metadata = { title: "Analizza una scheda" };

export default async function Analizza({ searchParams }: { searchParams: Promise<{ articolo?: string; esempio?: string }> }) {
  const { account } = await requireSubscriber("/app/analizza");
  const { articolo, esempio } = await searchParams;
  const articles = await select<Article>("dc_articles", { account_id: account.id }, { order: ["code", "asc"], limit: 5000 });
  return (
    <>
      <PageHead title="Analizza una scheda" intro="Scheda tecnica, dichiarazione o certificato del fornitore: Dichiaro lo legge e aggiorna il fascicolo dell'articolo." />
      <Analyze
        articles={articles.map((a) => ({ id: a.id, label: `${a.code} · ${a.name}`, own_brand: a.own_brand, food_contact: a.food_contact, reusable: a.reusable }))} preselect={articolo ?? ""}
        example={esempio ? sampleSheet : undefined}
      />
    </>
  );
}
