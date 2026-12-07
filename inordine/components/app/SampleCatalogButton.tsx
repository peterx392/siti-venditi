"use client";

import { LoaderCircle, PackageOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Carica il catalogo d'esempio (38 articoli di imballaggio, codici inventati) su un catalogo vuoto.
 * Serve a vedere una revisione d'ordine in un minuto, prima di esportare il listino dal gestionale.
 * `then` è la pagina da aprire dopo il caricamento (per esempio il nuovo ordine con il testo d'esempio).
 */
export function SampleCatalogButton({ then, label = "Prova con il catalogo d'esempio" }: { then?: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/app/catalogo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ esempio: true }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setBusy(false);
      return setError(data.error ?? "Non è stato possibile caricare l'esempio. Riprova.");
    }
    if (then) router.push(then);
    router.refresh();
    setBusy(false);
  }

  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={load} disabled={busy}>
        {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <PackageOpen size={18} aria-hidden="true" />}
        {busy ? "Carico l'esempio…" : label}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
