import Link from "next/link";
import { bs } from "@/lib/bs";
import { guides } from "@/lib/guides";
import { site } from "@/lib/site";

/** Footer nero: colonne con etichette in mono maiuscolo, dati legali, il nome a tutta larghezza e la firma. */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bs-footer" data-nav="dark">
      <div className="bs-footer-cols">
        <div className="bs-footer-col">
          <p className="bs-footer-label">Prodotto</p>
          <Link href="/#come-funziona">Come funziona</Link>
          <Link href="/demo">Demo gratuita</Link>
          <Link href="/#prezzi">Prezzi</Link>
          {(site.extraNav ?? []).map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
          <Link href="/#faq">Domande frequenti</Link>
          <Link href="/accedi">Accedi</Link>
        </div>
        <div className="bs-footer-col bs-footer-col--wide">
          <p className="bs-footer-label">Guide</p>
          {guides.slice(0, 4).map((g) => (
            <Link key={g.slug} href={`/guide/${g.slug}`}>
              {g.title}
            </Link>
          ))}
          <Link href="/guide">Tutte le guide</Link>
        </div>
        <div className="bs-footer-col">
          <p className="bs-footer-label">Contatti</p>
          <a href={`mailto:${site.legal.email}`}>{site.legal.email}</a>
          <Link href="/contatti">Scrivici</Link>
          <p className="bs-footer-label bs-footer-label--gap">Documenti</p>
          <Link href="/privacy">Privacy</Link>
          <Link href="/termini">Termini di servizio</Link>
        </div>
        <div className="bs-footer-legal">
          <p>
            © {year} {site.legal.company} · P.IVA {site.legal.vat}
          </p>
          <p className="bs-footer-label bs-footer-label--gap">Sede</p>
          <p className="bs-footer-place">{site.legal.address}</p>
        </div>
      </div>
      <p className="bs-wordmark" aria-hidden="true" data-sv-inview>
        {[...site.name].map((ch, i) => (
          <span key={i} className="l" style={{ ["--li" as string]: i }}>
            {ch}
          </span>
        ))}
      </p>
      <p className="bs-sign">
        {bs.sign.plain} <em className="bs-em">{bs.sign.em}</em>
      </p>
    </footer>
  );
}
