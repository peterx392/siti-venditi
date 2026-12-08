"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

// Voci comuni ai tre siti, più quelle proprie di un sito (site.extraNav, es. i casi studio di Citato).
const nav = [
  { href: "/#come-funziona", label: "Come funziona" },
  { href: "/demo", label: "Demo" },
  { href: "/#prezzi", label: "Prezzi" },
  ...(site.extraNav ?? []),
  { href: "/guide", label: "Guide" },
];

/**
 * Barra fissa, sottile e sfocata. Prende il colore della sezione che ha sotto: chiara sopra il nero
 * (data-nav="dark"), scura sopra il bianco. Le pagine senza sezioni marcate sono chiare.
 */
export function Header() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setScrolled(window.scrollY > 8);
      const probe = 40;
      let theme: string | null = null;
      for (const el of document.querySelectorAll<HTMLElement>("[data-nav]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) {
          theme = el.dataset.nav || null;
          break;
        }
      }
      setDark(theme === "dark");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const theme = open ? "dark" : dark ? "dark" : "light";

  return (
    <header className={`bs-nav is-${theme} ${scrolled ? "is-scrolled" : ""}`}>
      <div className="bs-nav-inner">
        <Link href="/" className="bs-nav-brand" aria-label={`${site.name}, torna alla home`} onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className="bs-nav-links" aria-label="Navigazione principale">
          {nav.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="bs-nav-actions">
          <Link href="/accedi" className="bs-nav-login">
            Accedi
          </Link>
          <Link href={site.header.ctaHref} className="bs-pill bs-nav-cta">
            {site.header.cta}
          </Link>
          <button
            type="button"
            className="bs-nav-menu"
            aria-label={open ? "Chiudi il menu" : "Apri il menu"}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-mobile" className="bs-sheet" aria-label="Navigazione mobile">
          {[...nav, { href: "/contatti", label: site.header.secondary }, { href: "/accedi", label: "Accedi" }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          <Link href={site.header.ctaHref} className="bs-pill bs-pill--light bs-pill--lg" onClick={() => setOpen(false)}>
            {site.header.cta}
          </Link>
        </nav>
      )}
    </header>
  );
}
