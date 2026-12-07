"use client";

import { track } from "@vercel/analytics";
import { CircleCheck, LoaderCircle, Send } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "ok" | "error";

export function LeadForm({
  topics,
  defaultTopic,
  compact = false,
}: {
  topics: string[];
  defaultTopic?: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, page: window.location.pathname }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Invio non riuscito");
      setStatus("ok");
      track("contatto_inviato", { pagina: window.location.pathname });
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Invio non riuscito");
    }
  }

  if (status === "ok") {
    return (
      <div className="form-success" role="status">
        <CircleCheck size={28} aria-hidden="true" />
        <div>
          <p className="strong">Richiesta ricevuta.</p>
          <p className="muted">Ti rispondiamo entro un giorno lavorativo, di solito molto prima.</p>
        </div>
      </div>
    );
  }

  return (
    <form className={`lead-form ${compact ? "lead-form-compact" : ""}`} onSubmit={onSubmit} noValidate={false}>
      <div className="field-row">
        <label className="field">
          <span>Nome e cognome</span>
          <input name="name" required autoComplete="name" placeholder="Mario Rossi" />
        </label>
        <label className="field">
          <span>Email di lavoro</span>
          <input name="email" type="email" required autoComplete="email" placeholder="mario@azienda.it" />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>Azienda</span>
          <input name="company" required autoComplete="organization" placeholder="Rossi Forniture S.r.l." />
        </label>
        <label className="field">
          <span>Telefono (facoltativo)</span>
          <input name="phone" type="tel" autoComplete="tel" placeholder="+39 ..." />
        </label>
      </div>
      {compact && <input type="hidden" name="topic" value={defaultTopic || topics[0]} />}
      {!compact && (
        <label className="field">
          <span>Di cosa hai bisogno?</span>
          <select name="topic" defaultValue={defaultTopic || topics[0]}>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      )}
      <label className="field">
        <span>Messaggio (facoltativo)</span>
        <textarea name="message" rows={compact ? 2 : 4} placeholder="Raccontaci in due righe la tua situazione." />
      </label>
      {/* Campo trappola anti-spam: invisibile alle persone. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <label className="check">
        <input type="checkbox" name="consent" required />
        <span>
          Ho letto l&apos;<Link href="/privacy">informativa privacy</Link> e acconsento a essere ricontattato.
        </span>
      </label>
      <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
        {status === "sending" ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
        {status === "sending" ? "Invio in corso…" : "Invia richiesta"}
      </button>
      {status === "error" && (
        <p className="form-error" role="alert">
          {message}. Riprova, oppure scrivici direttamente via email.
        </p>
      )}
    </form>
  );
}
