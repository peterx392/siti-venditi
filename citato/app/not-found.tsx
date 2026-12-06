import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <>
    <Header />
    <main id="contenuto">
    <section className="section page-top">
      <div className="container narrow center">
        <p className="eyebrow">Errore 404</p>
        <h1 className="h1">Questa pagina non esiste</h1>
        <p className="section-intro">Forse il link è cambiato. Riparti dalla home o prova la demo.</p>
        <div className="hero-ctas center-row">
          <Link href="/" className="btn btn-primary">Torna alla home</Link>
          <Link href="/demo" className="btn btn-ghost">Prova la demo</Link>
        </div>
      </div>
    </section>
    </main>
    <Footer />
    </>
  );
}
