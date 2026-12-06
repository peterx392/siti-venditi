"use client";

import { useState } from "react";

export function CompanyForm({ company }: { company: string }) {
  const [value, setValue] = useState(company);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setState("saving");
    await fetch("/api/app/account", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company: value }) });
    setState("saved");
  }

  return (
    <form onSubmit={save} className="stack-sm">
      <label className="field">
        Ragione sociale
        <input value={value} onChange={(e) => { setValue(e.target.value); setState("idle"); }} maxLength={120} />
      </label>
      <button className="btn btn-secondary btn-sm" disabled={state === "saving"}>
        {state === "saved" ? "Salvato" : "Salva"}
      </button>
    </form>
  );
}
