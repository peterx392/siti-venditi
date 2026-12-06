import Link from "next/link";
import { site } from "@/lib/site";
import { guides } from "@/lib/guides";
import { Logo } from "./Logo";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p className="muted small">{site.tagline}</p>
        </div>
        <div>
          <p className="footer-title">Prodotto</p>
          <ul className="footer-list">
            <li><Link href="/#come-funziona">Come funziona</Link></li>
            <li><Link href="/demo">Demo gratuita</Link></li>
            <li><Link href="/#prezzi">Prezzi</Link></li>
            <li><Link href="/#faq">Domande frequenti</Link></li>
          </ul>
        </div>
        <div>
          <p className="footer-title">Guide</p>
          <ul className="footer-list">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link href={`/guide/${g.slug}`}>{g.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer-title">Azienda</p>
          <ul className="footer-list">
            <li><Link href="/contatti">Contatti</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/termini">Termini di servizio</Link></li>
            <li><a href={`mailto:${site.legal.email}`}>{site.legal.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom small muted">
        <span>
          © {year} {site.legal.company} · P.IVA {site.legal.vat} · {site.legal.address}
        </span>
        <span>Fatto in Italia, a Bergamo.</span>
      </div>
    </footer>
  );
}
