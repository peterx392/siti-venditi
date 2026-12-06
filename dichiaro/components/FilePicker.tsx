"use client";

import { Upload, X } from "lucide-react";
import { useState, type DragEvent } from "react";

export type PickedFile = { name: string; type: string; data: string; size: number };

const MAX = 3_500_000;

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function FilePicker({
  value,
  onChange,
  accept = ".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv",
  hint = "PDF, foto o testo · max 3,5 MB",
}: {
  value: PickedFile | null;
  onChange: (f: PickedFile | null) => void;
  accept?: string;
  hint?: string;
}) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  async function handle(file: File | undefined) {
    setError("");
    if (!file) return;
    if (file.size > MAX) {
      setError("File troppo grande: massimo 3,5 MB.");
      return;
    }
    const data = await toBase64(file);
    const type = file.type || (file.name.endsWith(".txt") ? "text/plain" : "application/octet-stream");
    onChange({ name: file.name, type, data, size: file.size });
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setOver(false);
    handle(e.dataTransfer.files?.[0]);
  }

  if (value) {
    return (
      <span className="file-chip">
        {value.name} · {(value.size / 1024).toFixed(0)} KB
        <button type="button" aria-label="Rimuovi il file" onClick={() => onChange(null)}>
          <X size={16} />
        </button>
      </span>
    );
  }

  return (
    <>
      <label
        className={`dropzone ${over ? "is-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <Upload size={18} aria-hidden="true" />
        <span>
          <span className="strong">Carica un file</span> o trascinalo qui · {hint}
        </span>
        <input type="file" accept={accept} onChange={(e) => handle(e.target.files?.[0])} />
      </label>
      {error && <p className="form-error">{error}</p>}
    </>
  );
}
