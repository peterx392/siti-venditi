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
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Torna alla home">
          <Logo />
        </Link>
        <nav className="nav-desktop" aria-label="Navigazione principale">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="nav-link">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link href="/accedi" className="nav-link nav-desktop-only">
            Accedi
          </Link>
          <Link href="/contatti" className="btn btn-ghost btn-sm nav-desktop-only">
            {site.header.secondary}
          </Link>
          <Link href={site.header.ctaHref} className="btn btn-primary btn-sm">
            {site.header.cta}
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label={open ? "Chiudi il menu" : "Apri il menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="nav-mobile container" aria-label="Navigazione mobile">
          {[...nav, { href: "/contatti", label: "Contatti" }, { href: "/accedi", label: "Accedi" }].map((n) => (
            <Link key={n.href} href={n.href} className="nav-mobile-link" onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
