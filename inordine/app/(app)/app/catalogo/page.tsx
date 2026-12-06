import { PageHead } from "@/components/app/AppShell";
import { CatalogManager } from "@/components/app/CatalogManager";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { CatalogRow } from "@/lib/orders";

export const metadata = { title: "Catalogo" };

export default async function Catalogo() {
  const { account } = await requireSubscriber("/app/catalogo");
  const items = await select<CatalogRow>("io_catalog", { account_id: account.id }, { order: ["code", "asc"], limit: 20000 });
  return (
    <>
      <PageHead title="Catalogo" intro="I tuoi articoli: Inordine abbina gli ordini solo a questi codici, mai a codici inventati." />
      <CatalogManager items={items.map((i) => ({ id: i.id, code: i.code, description: i.description, unit: i.unit, keywords: i.keywords }))} />
    </>
  );
}
