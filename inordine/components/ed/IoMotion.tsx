"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Movimento del sito di Inordine, con librerie collaudate invece di animazioni fatte a mano:
 * - Lenis: scorrimento morbido con la rotella (non sul touch), sincronizzato con ScrollTrigger;
 * - barra verde di avanzamento della lettura in cima;
 * - titoli [data-io-split] che salgono riga per riga da una maschera (SplitText);
 * - frasi [data-io-words] che si accendono parola per parola mentre scorri;
 * - numeri [data-io-count] che contano, strisce di frammenti d'ordine [data-io-row] che scorrono con la pagina;
 * - "Come funziona": colonna fissa con il passo attivo e la scena che cambia (da 1081 px in su);
 * - il visto [data-io-draw] che si traccia quando entra in vista.
 * Con prefers-reduced-motion niente movimento: restano la barra di avanzamento e il cambio dei passi.
 */
export function IoMotion() {
  const pathname = usePathname();

  // Scorrimento morbido: una sola istanza per tutto il sito.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.11, anchors: { offset: -84 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".io-progress");
    const progress = bar
      ? ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (st) => gsap.set(bar, { scaleX: st.progress }),
        })
      : null;

    const mm = gsap.matchMedia();

    // ---- Come funziona: il passo attivo segue lo scorrimento (solo schermi larghi). ----
    mm.add("(min-width: 1081px)", () => {
      const steps = document.querySelector<HTMLElement>(".io-steps");
      const track = steps?.querySelector<HTMLElement>(".io-steps-track");
      if (!steps || !track) return;
      const items = Array.from(steps.querySelectorAll<HTMLElement>(".io-steps-list li"));
      const panels = Array.from(steps.querySelectorAll<HTMLElement>(".io-panel"));
      const fill = steps.querySelector<HTMLElement>(".io-steps-bar");
      const n = panels.length;
      let current = -1;
      const show = (i: number) => {
        if (i === current) return;
        current = i;
        items.forEach((el, k) => el.classList.toggle("is-on", k === i));
        panels.forEach((el, k) => {
          el.classList.toggle("is-on", k === i);
          el.classList.toggle("is-past", k < i);
          el.setAttribute("aria-hidden", k === i ? "false" : "true");
        });
      };
      steps.classList.add("is-live");
      show(0);
      const st = ScrollTrigger.create({
        trigger: track,
        start: "top top+=76",
        end: "bottom bottom",
        onUpdate: (self) => {
          show(Math.min(n - 1, Math.floor(self.progress * n)));
          if (fill) gsap.set(fill, { scaleY: self.progress });
        },
      });
      return () => {
        st.kill();
        steps.classList.remove("is-live");
        items.forEach((el) => el.classList.remove("is-on"));
        panels.forEach((el) => {
          el.classList.remove("is-on", "is-past");
          el.removeAttribute("aria-hidden");
        });
      };
    });

    mm.add({ motion: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" }, (ctx) => {
      const { motion } = ctx.conditions as { motion: boolean; still: boolean };
      const hero = document.querySelectorAll<HTMLElement>(".io-hero .io-pre:not(.io-bench)");

      if (!motion) {
        hero.forEach((el) => el.classList.remove("io-pre"));
        document.querySelectorAll<HTMLElement>(".io-hero .io-line-mask").forEach((m) => m.classList.add("is-open"));
        return;
      }

      // ---- Apertura dell'hero ----
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      hero.forEach((el) => {
        gsap.set(el, { opacity: 1 });
        el.classList.remove("io-pre");
      });
      tl.from(".io-hero .io-docbar", { opacity: 0, duration: 0.8 }, 0)
        .from(".io-hero .io-h1 .io-line-mask > span", { yPercent: 108, duration: 1.3, stagger: 0.12 }, 0.05)
        // Finita la salita, le maschere si aprono e il visto si traccia.
        .add(() => document.querySelectorAll<HTMLElement>(".io-hero .io-line-mask").forEach((m) => m.classList.add("is-open")), 1.05)
        .fromTo(".io-hero .io-h1 [data-io-draw]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, 1.1)
        .from(".io-hero [data-io-fade]", { y: 22, opacity: 0, duration: 1, stagger: 0.08 }, 0.5);

      // ---- Titoli: righe che salgono da una maschera ----
      gsap.utils.toArray<HTMLElement>("[data-io-split]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "io-line",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.15,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            }),
        });
      });

      // ---- Frasi che si accendono parola per parola ----
      gsap.utils.toArray<HTMLElement>("[data-io-words]").forEach((el) => {
        const split = SplitText.create(el, { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 42%", scrub: true } }
        );
      });

      // ---- Comparse ----
      gsap.utils.toArray<HTMLElement>("[data-io-in]").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          delay: (Number(el.dataset.ioIn) || 0) * 0.08,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // ---- Numeri che contano ----
      gsap.utils.toArray<HTMLElement>("[data-io-count]").forEach((el) => {
        const final = el.textContent || "";
        const nums = final.match(/\d+/g)?.map(Number) ?? [];
        if (!nums.length) return;
        const o = { t: 0 };
        gsap.to(o, {
          t: 1,
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => {
            let k = 0;
            el.textContent = final.replace(/\d+/g, () => String(Math.round(nums[k++] * o.t)));
          },
          onComplete: () => {
            el.textContent = final;
          },
        });
        el.textContent = final.replace(/\d+/g, "0");
      });

      // ---- Domande che scorrono con la pagina ----
      gsap.utils.toArray<HTMLElement>("[data-io-row]").forEach((row) => {
        const dir = row.dataset.ioRow === "right" ? 1 : -1;
        gsap.fromTo(
          row,
          { xPercent: dir > 0 ? -28 : 0 },
          {
            xPercent: dir > 0 ? 0 : -28,
            ease: "none",
            scrollTrigger: { trigger: row.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 },
          }
        );
      });

      // ---- Cerchi a matita fuori dall'hero ----
      gsap.utils.toArray<SVGPathElement>("[data-io-draw]").forEach((p) => {
        if (p.closest(".io-hero")) return;
        gsap.fromTo(
          p,
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", scrollTrigger: { trigger: p.closest("svg"), start: "top 80%", once: true } }
        );
      });

      // ---- Leggera profondità sulle schede ----
      gsap.utils.toArray<HTMLElement>("[data-io-depth]").forEach((el) => {
        gsap.fromTo(el, { y: 40 }, { y: -40, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });

    // Dopo il caricamento dei font le misure cambiano.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      mm.revert();
      progress?.kill();
    };
  }, [pathname]);

  return <div className="io-progress" aria-hidden="true" />;
}
