"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Movimento del sito, in un solo posto e senza librerie:
 * - parole che si accendono mentre scorri ([data-sv-words]);
 * - numeri che salgono quando entrano in vista ([data-sv-count]);
 * - carte impilate che arretrano quando arriva la successiva (.sv-card);
 * - classe is-in sugli elementi [data-sv-inview] quando entrano in vista;
 * - luce che segue il puntatore sui blocchi scuri (.sv-cta, .sv-board).
 * Con prefers-reduced-motion resta tutto fermo e leggibile.
 */
export function Motion() {
  const pathname = usePathname();
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add("sv-motion");

    // ---- Comparsa in vista ----
    const inview = Array.from(document.querySelectorAll<HTMLElement>("[data-sv-inview]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );
    inview.forEach((el) => io.observe(el));

    // ---- Numeri che salgono ----
    const counters = Array.from(document.querySelectorAll<HTMLElement>("[data-sv-count]"));
    const cio = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          cio.unobserve(el);
          const final = el.dataset.svCount || el.textContent || "";
          const nums = final.match(/\d+/g)?.map(Number) ?? [];
          if (!nums.length || reduce) {
            el.textContent = final;
            continue;
          }
          const start = performance.now();
          const dur = 1400;
          const step = (now: number) => {
            const t = easeOutExpo(clamp((now - start) / dur));
            let k = 0;
            el.textContent = final.replace(/\d+/g, () => String(Math.round(nums[k++] * t)));
            if (t < 1) requestAnimationFrame(step);
            else el.textContent = final;
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => {
      const final = el.textContent || "";
      el.dataset.svCount = final;
      if (!reduce) el.textContent = final.replace(/\d+/g, "0");
      cio.observe(el);
    });

    // ---- Luce che segue il puntatore ----
    const glows = Array.from(document.querySelectorAll<HTMLElement>(".sv-cta, .sv-board"));
    const onMove = (ev: PointerEvent) => {
      const el = ev.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${ev.clientX - r.left}px`);
      el.style.setProperty("--my", `${ev.clientY - r.top}px`);
    };
    if (!reduce) glows.forEach((el) => el.addEventListener("pointermove", onMove));

    // ---- Effetti legati allo scorrimento ----
    const words = Array.from(document.querySelectorAll<HTMLElement>("[data-sv-words]")).map((el) => ({
      el,
      w: Array.from(el.querySelectorAll<HTMLElement>(".w")),
      lit: -1,
    }));
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".sv-card"));

    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const s of words) {
        const r = s.el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const p = reduce ? 1 : clamp((vh * 0.88 - r.top) / (r.height + vh * 0.32));
        const lit = Math.round(p * s.w.length);
        if (lit === s.lit) continue;
        s.lit = lit;
        s.w.forEach((w, i) => w.classList.toggle("on", i < lit));
      }
      if (!reduce) {
        for (let i = 0; i < cards.length - 1; i++) {
          const r = cards[i].getBoundingClientRect();
          const n = cards[i + 1].getBoundingClientRect();
          const p = clamp((r.bottom - n.top) / r.height);
          cards[i].style.setProperty("--p", p.toFixed(3));
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      io.disconnect();
      cio.disconnect();
      glows.forEach((el) => el.removeEventListener("pointermove", onMove));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
    // Si rifà a ogni cambio di pagina: il layout resta montato, i contenuti no.
  }, [pathname]);
  return null;
}
