"use client";

import { LoaderCircle, Radar } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Avvia un controllo e lo porta avanti a passi, mostrando l'avanzamento. Riprende da solo un controllo già in corso. */
export function StartRun({ runningId, label = "Avvia un controllo", unavailable = false }: { runningId: string | null; label?: string; unavailable?: boolean }) {
  const router = useRouter();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  async function drive(id: string) {
    busy.current = true;
    setProgress({ done: 0, total: 0 });
    for (let i = 0; i < 80; i++) {
      const res = await fetch(`/api/app/controlli/${id}`, { method: "POST" });
      const d = (await res.json().catch(() => ({}))) as { status?: string; done?: number; total?: number; error?: string };
      if (!res.ok) {
        setError(d.error ?? "Il controllo si è interrotto. Riprova.");
        setProgress(null);
        break;
      }
      setProgress({ done: d.done ?? 0, total: d.total ?? 0 });
      if (d.status !== "in_corso") {
        router.push(`/app/controlli/${id}`);
        router.refresh();
        break;
      }
    }
    busy.current = false;
  }

  useEffect(() => {
    if (runningId && !busy.current) drive(runningId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runningId]);

  async function start() {
    setError(null);
    const res = await fetch("/api/app/controlli", { method: "POST" });
    const d = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!res.ok || !d.id) return setError(d.error ?? "Non riuscito.");
    drive(d.id);
  }

  if (progress) {
    const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 5;
    return (
      <div className="run-progress" role="status" aria-live="polite">
        <LoaderCircle size={18} className="spin" aria-hidden="true" />
        <div>
          <p className="small strong" style={{ margin: 0 }}>
            {progress.total && progress.done >= progress.total ? "Analizzo le risposte…" : `Sto chiedendo alle AI · ${progress.done}/${progress.total || "…"}`}
          </p>
          <div className="meter-bar"><span style={{ width: `${pct}%` }} /></div>
        </div>
      </div>
    );
  }
  if (unavailable) {
    return (
      <div className="stack-sm" style={{ justifyItems: "end" }}>
        <button type="button" className="btn btn-primary" disabled>
          <Radar size={18} aria-hidden="true" /> {label}
        </button>
        <p className="small muted" style={{ margin: 0, maxWidth: 360, textAlign: "right" }}>
          Il controllo non è disponibile in questo momento: gli assistenti AI non sono ancora collegati al servizio. Nel frattempo puoi preparare profilo e domande: non perdi nulla e nessun controllo viene conteggiato.
        </p>
      </div>
    );
  }
  return (
    <div className="stack-sm" style={{ justifyItems: "end" }}>
      <button type="button" className="btn btn-primary" onClick={start}>
        <Radar size={18} aria-hidden="true" /> {label}
      </button>
      {error && <p className="form-error" role="alert" style={{ maxWidth: 360 }}>{error}</p>}
    </div>
  );
}
