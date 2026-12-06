import { notFound } from "next/navigation";
import { PageHead } from "@/components/app/AppShell";
import { Fascicolo } from "@/components/app/Fascicolo";
import { planOf, requireSubscriber } from "@/lib/account";
import { get, select } from "@/lib/db";
import { CHECKS, ROLE_LABEL, type Article, type DocumentRow, type Supplier } from "@/lib/fascicolo";
import { absoluteUrl } from "@/lib/url";

export const metadata = { title: "Fascicolo" };

export default async function FascicoloPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ analizzato?: string }> }) {
  const { id } = await params;
  const { analizzato } = await searchParams;
  const { account } = await requireSubscriber(`/app/articoli/${id}`);
  const article = await get<Article>("dc_articles", { id, account_id: account.id });
  if (!article) notFound();
  const [docs, suppliers] = await Promise.all([
    select<DocumentRow>("dc_documents", { account_id: account.id, article_id: id }, { order: ["created_at", "desc"] }),
    select<Supplier>("dc_suppliers", { account_id: account.id }, { order: ["name", "asc"] }),
  ]);
  return (
    <>
      <PageHead title={`${article.code} · ${article.name}`} intro={`Ruolo: ${ROLE_LABEL[article.role]} · fascicolo completo al ${article.completeness}%`} />
      {analizzato && <p className="alert alert-info">Documento analizzato. {article.summary}</p>}
      <Fascicolo
        article={article}
        help={Object.fromEntries(CHECKS.map((c) => [c.key, c.help]))}
        docs={docs.map((d) => ({ id: d.id, name: d.name, kind: d.kind, date: d.doc_date, created_at: d.created_at, hasFile: !!d.storage_path }))}
        suppliers={suppliers.map((s) => ({ id: s.id, name: s.name }))}
        canShare={!!planOf(account)?.caps.share}
        shareUrl={article.share_token ? absoluteUrl(`/f/${article.share_token}`) : null}
      />
    </>
  );
}
