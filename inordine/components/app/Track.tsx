"use client";

import { track } from "@vercel/analytics";
import { useEffect } from "react";

/**
 * Eventi dell'imbuto dentro l'app (esperimento E1 esteso, docs/crescita.md): completano "demo_completata" e
 * "contatto_inviato" del sito con accesso, piano scelto, abbonamento attivo e primo valore.
 * Vercel Analytics è senza cookie e manda gli eventi solo sul deploy Vercel; qui non partono dati personali,
 * solo il nome dell'evento e proprietà generiche (piano, prodotto).
 */

type Props = Record<string, string | number | boolean | null>;

/**
 * Manda l'evento una volta. Con `once` lo manda una sola volta per browser (chiave in localStorage),
 * così ricaricare la Panoramica non conta due volte lo stesso "primo valore".
 */
export function TrackOnce({ event, props, once }: { event: string; props?: Props; once?: string }) {
  const json = JSON.stringify(props ?? {});
  useEffect(() => {
    try {
      if (once) {
        const key = `sv-ev:${once}`;
        if (window.localStorage.getItem(key)) return;
        window.localStorage.setItem(key, "1");
      }
    } catch {
      // localStorage non disponibile (navigazione privata rigida): l'evento parte comunque.
    }
    track(event, JSON.parse(json) as Props);
  }, [event, once, json]);
  return null;
}

/** Ascolta l'invio dei moduli con data-track="nome-evento" (per esempio i piani in /abbonati) e manda l'evento con il piano scelto. */
export function TrackForms() {
  useEffect(() => {
    function onSubmit(e: SubmitEvent) {
      const form = e.target as HTMLFormElement | null;
      const name = form?.dataset?.track;
      if (!name) return;
      const plan = (form.elements.namedItem("plan") as HTMLInputElement | null)?.value ?? null;
      track(name, { piano: plan });
    }
    document.addEventListener("submit", onSubmit, true);
    return () => document.removeEventListener("submit", onSubmit, true);
  }, []);
  return null;
}
