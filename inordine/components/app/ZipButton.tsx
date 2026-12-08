"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { downloadZip } from "@/lib/zip";

/** Scarica più documenti in un solo ZIP, creato nel browser. */
export function ZipButton({ name, files, className = "", label = "Scarica tutto (ZIP)" }: { name: string; files: { name: string; url: string }[]; className?: string; label?: string }) {
  const [done, setDone] = useState<number | null>(null);
  const [error, setError] = useState("");
  async function go() {
    setError("");
    setDone(0);
    const failed = await downloadZip(name || "Documenti", files, setDone);
    setDone(null);
    if (failed) setError(`${failed} file non scaricati: aprili uno per uno dall'elenco.`);
  }
  return (
    <div className={className}>
      <button type="button" className="btn btn-secondary" disabled={done !== null} onClick={go}>
        {done !== null ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
        {done !== null ? ` ${done} di ${files.length}…` : ` ${label}`}
      </button>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
