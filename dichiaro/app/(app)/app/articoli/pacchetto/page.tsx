import { PageHead } from "@/components/app/AppShell";
import { Package } from "@/components/app/Package";
import { requireSubscriber } from "@/lib/account";
import { appConfig } from "@/lib/app-config";
import { select } from "@/lib/db";
import type { Article, Supplier } from "@/lib/fascicolo";

export const metadata = { title: "Link per un cliente" };

export default async function Pacchetto() {
  const { account } = await requireSubscriber("/app/articoli/pacchetto");
  const [articles, suppliers] = await Promise.all([
    select<Article>("dc_articles", { account_id: account.id }, { order: ["code", "asc"], limit: 5000 }),
    select<Supplier>("dc_suppliers", { account_id: account.id }),
  ]);
  const sup = new Map(suppliers.map((s) => [s.id, s.name]));
  const canShare = !!appConfig.plans.find((p) => p.id === account.plan)?.caps.share;
  return (
    <>
      <PageHead
        title="Link per un cliente"
        intro="Un cliente chiede a che punto siete con il PPWR? Scegli gli imballaggi che gli vendi: un solo link con lo stato di tutti, e la mail già scritta."
      />
      <Package
        canShare={canShare}
        company={account.company}
        articles={articles.map((a) => ({ id: a.id, code: a.code, name: a.name, supplier: sup.get(a.supplier_id ?? "") ?? "", completeness: a.completeness }))}
      />
    </>
  );
}
