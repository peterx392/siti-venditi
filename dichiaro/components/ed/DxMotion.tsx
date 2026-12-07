"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Movimento del sito di Dichiaro, con librerie collaudate (GSAP 3.15 + ScrollTrigger/SplitText, Lenis 1.3):
 * - Lenis: scorrimento morbido con la rotella (non sul touch), sincronizzato con ScrollTrigger;
 * - linguetta kraft di avanzamento della lettura in cima;
 * - apertura dell'hero: righe del titolo che salgono, poi testo e pulsanti;
 * - titoli [data-dx-split] riga per riga da una maschera; frasi [data-dx-words] che si accendono scorrendo;
 * - comparse [data-dx-in]; cartelle [data-dx-file] che si "archiviano" salendo con una leggera rotazione;
 * - "Come funziona": colonna fissa con il passo attivo e la scena che cambia (da 1081 px in su).
 * Con prefers-reduced-motion niente movimento: restano la barra di avanzamento e il cambio dei passi.
 */
export function DxMotion() {
  const pathname = usePathname();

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
    const bar = document.querySelector<HTMLElement>(".dx-progress");
    const progress = bar
      ? ScrollTrigger.create({ start: 0, end: "max", onUpdate: (st) => gsap.set(bar, { scaleX: st.progress }) })
      : null;

    const mm = gsap.matchMedia();

    // ---- Come funziona: il passo attivo segue lo scorrimento (solo schermi larghi). ----
    mm.add("(min-width: 1081px)", () => {
      const steps = document.querySelector<HTMLElement>(".dx-steps");
      const track = steps?.querySelector<HTMLElement>(".dx-steps-track");
      if (!steps || !track) return;
      const items = Array.from(steps.querySelectorAll<HTMLElement>(".dx-steps-list li"));
      const panels = Array.from(steps.querySelectorAll<HTMLElement>(".dx-panel"));
      const fill = steps.querySelector<HTMLElement>(".dx-steps-bar");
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
      const hero = document.querySelectorAll<HTMLElement>(".dx-hero .dx-pre:not(.dx-demo)");
      const masks = () => document.querySelectorAll<HTMLElement>(".dx-hero .dx-line-mask").forEach((m) => m.classList.add("is-open"));

      if (!motion) {
        hero.forEach((el) => el.classList.remove("dx-pre"));
        masks();
        return;
      }

      // ---- Apertura dell'hero ----
      hero.forEach((el) => {
        gsap.set(el, { opacity: 1 });
        el.classList.remove("dx-pre");
      });
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(".dx-hero .dx-hero-ref", { opacity: 0, duration: 0.8 }, 0)
        .from(".dx-hero .dx-h1 .dx-line-mask > span", { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.05)
        .add(masks, 1.2)
        .from(".dx-hero [data-dx-fade]", { y: 22, opacity: 0, duration: 1, stagger: 0.08 }, 0.45);

      // ---- Titoli riga per riga ----
      gsap.utils.toArray<HTMLElement>("[data-dx-split]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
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
      gsap.utils.toArray<HTMLElement>("[data-dx-words]").forEach((el) => {
        const split = SplitText.create(el, { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.15 },
          { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 45%", scrub: true } }
        );
      });

      // ---- Comparse ----
      gsap.utils.toArray<HTMLElement>("[data-dx-in]").forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          delay: (Number(el.dataset.dxIn) || 0) * 0.08,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // ---- Cartelle che si archiviano: salgono e si raddrizzano seguendo lo scorrimento ----
      gsap.utils.toArray<HTMLElement>("[data-dx-file]").forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 90, rotate: i % 2 ? 1.6 : -1.6 },
          { y: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 55%", scrub: 0.8 } }
        );
      });

      // ---- Righe delle regole: il numero scorre più lento del testo ----
      gsap.utils.toArray<HTMLElement>(".dx-rules .n").forEach((el) => {
        gsap.fromTo(el, { y: 26 }, { y: -10, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      mm.revert();
      progress?.kill();
    };
  }, [pathname]);

  return <div className="dx-progress" aria-hidden="true" />;
}
