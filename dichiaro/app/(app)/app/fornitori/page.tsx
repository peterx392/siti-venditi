import { PageHead } from "@/components/app/AppShell";
import { Suppliers } from "@/components/app/Suppliers";
import { requireSubscriber } from "@/lib/account";
import { select } from "@/lib/db";
import type { Article, RequestRow, Supplier } from "@/lib/fascicolo";

export const metadata = { title: "Fornitori e richieste" };

export default async function Fornitori() {
  const { account } = await requireSubscriber("/app/fornitori");
  const [suppliers, requests, articles] = await Promise.all([
    select<Supplier>("dc_suppliers", { account_id: account.id }, { order: ["name", "asc"] }),
    select<RequestRow>("dc_requests", { account_id: account.id }, { order: ["created_at", "desc"] }),
    select<Article>("dc_articles", { account_id: account.id }, { limit: 5000 }),
  ]);
  const code = new Map(articles.map((a) => [a.id, a.code]));
  return (
    <>
      <PageHead title="Fornitori e richieste" intro="Chiedi i documenti mancanti, tieni traccia di chi ha risposto e sollecita chi è in ritardo." />
      <Suppliers
        suppliers={suppliers.map((s) => ({
          ...s,
          gaps: articles.filter((a) => a.supplier_id === s.id && a.completeness < 100).length,
          total: articles.filter((a) => a.supplier_id === s.id).length,
        }))}
        requests={requests.map((r) => ({
          ...r,
          supplierId: r.supplier_id,
          supplierName: suppliers.find((s) => s.id === r.supplier_id)?.name ?? "Fornitore non indicato",
          supplierEmail: suppliers.find((s) => s.id === r.supplier_id)?.email ?? "",
          codes: r.article_ids.map((id) => code.get(id)).filter(Boolean) as string[],
        }))}
      />
    </>
  );
}
