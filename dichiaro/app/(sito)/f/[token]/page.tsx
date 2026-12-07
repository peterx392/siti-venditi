import { FileText } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dbReady, get, select } from "@/lib/db";
import { STATUS_BADGE, STATUS_LABEL, type Article, type DocumentRow } from "@/lib/fascicolo";
import { KNOWLEDGE_DATE } from "@/lib/ppwr";

export const metadata: Metadata = { title: "Fascicolo PPWR", robots: { index: false, follow: false } };

export default async function FascicoloPubblico({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!dbReady()) notFound();
  const article = await get<Article & { account_id: string }>("dc_articles", { share_token: token, share_enabled: true });
  if (!article) notFound();
  const [account, docs] = await Promise.all([
    get<{ company: string | null }>("accounts", { id: article.account_id }),
    select<DocumentRow>("dc_documents", { account_id: article.account_id, article_id: article.id }, { order: ["created_at", "desc"] }),
  ]);
  return (
    <section className="section page-top">
      <div className="container narrow">
        <p className="eyebrow">Fascicolo PPWR condiviso{account?.company ? ` da ${account.company}` : ""}</p>
        <h1 className="h2">{article.code} · {article.name}</h1>
        <p className="muted">Aggiornato il {new Date(article.updated_at ?? article.created_at).toLocaleDateString("it-IT")} · completo al {article.completeness}%</p>
        <ul className="list-plain mt-32">
          {article.checklist.map((c) => (
            <li key={c.key} className="row-actions" style={{ justifyContent: "space-between", borderBottom: "1px solid var(--border)", paddingBottom: 10 }}>
              <span>{c.label} <span className="small muted">({c.ref})</span></span>
              <span className={`badge ${STATUS_BADGE[c.status]}`}>{STATUS_LABEL[c.status]}</span>
            </li>
          ))}
        </ul>
        {docs.some((d) => d.storage_path) && (
          <>
            <h2 className="h3 mt-48">Documenti</h2>
            <ul className="list-plain">
              {docs.filter((d) => d.storage_path).map((d) => (
                <li key={d.id} className="row-actions">
                  <FileText size={16} aria-hidden="true" />
                  <a href={`/api/fascicolo/${token}?doc=${d.id}`} target="_blank" rel="noreferrer">{d.name}</a>
                  <span className="small muted">{d.kind ?? ""}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="field-hint mt-48">
          Pagina generata con Dichiaro, che organizza la documentazione PPWR (Reg. UE 2025/40) ma non certifica la conformità. Riferimenti verificati al {KNOWLEDGE_DATE}.
        </p>
      </div>
    </section>
  );
}
