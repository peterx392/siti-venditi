"use client";

import { LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { appConfig } from "@/lib/app-config";

type Props = {
  children: ReactNode;
  email: string;
  planName: string;
  meter: { label: string; used: number; limit: number };
};

export function AppShell({ children, email, planName, meter }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const pct = meter.limit > 0 ? Math.min(100, Math.round((meter.used / meter.limit) * 100)) : 0;

  return (
    <div className="app" data-product={appConfig.product}>
      <aside className={`app-side ${open ? "is-open" : ""}`}>
        <div className="app-side-top">
          <Link href="/app" className="brand" aria-label="Panoramica">
            <Logo />
          </Link>
          <button type="button" className="menu-toggle app-only-mobile" aria-label={open ? "Chiudi il menu" : "Apri il menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <nav className="app-nav" aria-label="Menu dell'app">
          {appConfig.nav.map((n) => {
            const active = n.href === "/app" ? path === "/app" : path.startsWith(n.href);
            const Icon = n.icon;
            return (
              <Link key={n.href} href={n.href} className={`app-nav-link ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>
                <Icon size={18} aria-hidden="true" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="app-side-foot">
          <div className="meter" aria-label={`${meter.label}: ${meter.used} su ${meter.limit}`}>
            <div className="meter-row small">
              <span>{meter.label}</span>
              <span className="tabular">
                {meter.used}/{meter.limit}
              </span>
            </div>
            <div className="meter-bar">
              <span style={{ width: `${pct}%` }} className={pct >= 90 ? "is-high" : ""} />
            </div>
            <p className="field-hint">Piano {planName} · si azzera il 1° del mese</p>
          </div>
          <p className="app-email small" title={email}>{email}</p>
          <form action="/api/auth/esci" method="post">
            <button className="app-nav-link app-logout">
              <LogOut size={18} aria-hidden="true" /> Esci
            </button>
          </form>
        </div>
      </aside>
      <div className="app-main">{children}</div>
    </div>
  );
}

export function PageHead({ title, intro, actions, eyebrow }: { title: ReactNode; intro?: string; actions?: ReactNode; eyebrow?: string }) {
  return (
    <header className="app-head">
      <div>
        {eyebrow && <span className="app-eyebrow">{eyebrow}</span>}
        <h1 className="app-title">{title}</h1>
        {intro && <p className="muted app-intro">{intro}</p>}
      </div>
      {actions && <div className="app-head-actions">{actions}</div>}
    </header>
  );
}
