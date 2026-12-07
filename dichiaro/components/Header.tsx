"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

const nav = [
  { href: "/#come-funziona", label: "Come funziona" },
  { href: "/demo", label: "Demo" },
  { href: "/#prezzi", label: "Prezzi" },
  { href: "/guide", label: "Guide" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      // Scendendo oltre la prima schermata l'header si toglie di mezzo; risalendo torna subito.
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 480);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`sv-header ${scrolled || open ? "is-scrolled" : ""} ${hidden && !open ? "is-hidden" : ""}`}>
      <div className="sv-wrap sv-header-inner">
        <Link href="/" className="brand" aria-label={`${site.name}, torna alla home`} onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className="sv-nav" aria-label="Navigazione principale">
          {nav.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="sv-header-actions">
          <Link href="/accedi" className="sv-text-link">
            Accedi
          </Link>
          <Link href={site.header.ctaHref} className="sv-btn sv-btn--dark sv-btn--sm">
            {site.header.cta}
          </Link>
          <button
            type="button"
            className="sv-menu-btn"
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
        <nav id="menu-mobile" className="sv-sheet" aria-label="Navigazione mobile">
          {[...nav, { href: "/contatti", label: site.header.secondary }, { href: "/accedi", label: "Accedi" }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          <Link href={site.header.ctaHref} className="sv-btn sv-btn--dark sv-btn--lg" onClick={() => setOpen(false)}>
            {site.header.cta}
          </Link>
        </nav>
      )}
    </header>
  );
}
