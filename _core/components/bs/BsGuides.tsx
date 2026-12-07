"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

type Item = { href: string; title: string; minutes: number; color: string };

/**
 * Guide come carosello di schede grandi (scorrimento orizzontale con aggancio), frecce tonde sotto.
 * Senza JS resta uno scorrimento orizzontale normale.
 */
export function BsGuides({ items }: { items: Item[] }) {
  const track = useRef<HTMLUListElement>(null);
  const go = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("li");
    const step = card ? card.offsetWidth + 40 : el.clientWidth * 0.7;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };
  return (
    <div className="bs-gcar">
      <ul ref={track} className="bs-gtrack">
        {items.map((g, i) => (
          <li key={g.href} className="bs-gslide">
            <Link href={g.href} className="bs-gcard" style={{ ["--c" as string]: g.color }}>
              <span className="bs-gcard-n" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="bs-gcard-min">{g.minutes} min di lettura</span>
              <span className="bs-gcard-title">{g.title}</span>
              <span className="bs-gcard-go">
                Leggi <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="bs-gnav">
        <button type="button" className="bs-round" onClick={() => go(-1)} aria-label="Guida precedente">
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <button type="button" className="bs-round" onClick={() => go(1)} aria-label="Guida successiva">
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
