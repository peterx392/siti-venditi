import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/app/LoginForm";
import { getSession } from "@/lib/session";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Accedi",
  description: `Accedi all'area clienti di ${site.name}.`,
  robots: { index: false, follow: false },
  alternates: { canonical: "/accedi" },
};

export default async function Accedi({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
  if (await getSession()) redirect(dest);
  return (
    <section className="section auth-page">
      <div className="container auth-grid">
        <div>
          <p className="eyebrow">Area clienti</p>
          <h1 className="h2">Accedi a {site.name}</h1>
          <p className="lead">L&apos;app è riservata agli abbonati. Se non hai ancora un abbonamento, dopo l&apos;accesso scegli il piano.</p>
        </div>
        <div className="card">
          <LoginForm next={dest} />
        </div>
      </div>
    </section>
  );
}
