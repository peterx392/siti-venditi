import Link from "next/link";
import { bs } from "@/lib/bs";
import { guides } from "@/lib/guides";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="sv-footer">
      <div className="sv-wrap">
        <div className="sv-footer-top">
          <div>
            <Logo />
            <p className="bs-sign" style={{ marginTop: 28 }}>
              {bs.sign.plain} <em className="bs-em">{bs.sign.em}</em>
            </p>
          </div>
          <div>
            <p className="sv-footer-title">Prodotto</p>
            <ul>
              <li><Link href="/#come-funziona">Come funziona</Link></li>
              <li><Link href="/demo">Demo gratuita</Link></li>
              <li><Link href="/#prezzi">Prezzi</Link></li>
              <li><Link href="/#faq">Domande frequenti</Link></li>
              <li><Link href="/accedi">Accedi</Link></li>
            </ul>
          </div>
          <div>
            <p className="sv-footer-title">Guide</p>
            <ul>
              {guides.slice(0, 5).map((g) => (
                <li key={g.slug}>
                  <Link href={`/guide/${g.slug}`}>{g.title}</Link>
                </li>
              ))}
              {guides.length > 5 ? (
                <li>
                  <Link href="/guide">Tutte le guide</Link>
                </li>
              ) : null}
            </ul>
          </div>
          <div>
            <p className="sv-footer-title">Azienda</p>
            <ul>
              <li><Link href="/contatti">Contatti</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
              <li><Link href="/termini">Termini di servizio</Link></li>
              <li><a href={`mailto:${site.legal.email}`}>{site.legal.email}</a></li>
            </ul>
          </div>
        </div>
        <p className="sv-wordmark" aria-hidden="true" data-sv-inview>
          {[...site.name].map((ch, i) => (
            <span key={i} className="l" style={{ ["--li" as string]: i }}>
              {ch}
            </span>
          ))}
          <span className="l sv-wordmark-dot" style={{ ["--li" as string]: site.name.length }}>
            .
          </span>
        </p>
        <div className="sv-footer-bottom">
          <span>
            © {year} {site.legal.company} · P.IVA {site.legal.vat} · {site.legal.address}
          </span>
          <span>Fatto in Italia, a Bergamo.</span>
        </div>
      </div>
    </footer>
  );
}
