"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, LoaderCircle, Mail } from "lucide-react";
import { useState } from "react";

export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; hint?: string };
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Qualcosa non ha funzionato. Riprova.");
    setHint(data.hint ?? null);
    setStep("code");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code, next }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; next?: string };
    if (!res.ok) {
      setBusy(false);
      return setError(data.error ?? "Codice non valido.");
    }
    track("accesso");
    window.location.href = data.next ?? "/app";
  }

  return step === "email" ? (
    <form className="auth-form" onSubmit={send}>
      <label className="field">
        Email di lavoro
        <input
          type="email"
          required
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@azienda.it"
        />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />}
        Mandami il codice
      </button>
      <p className="field-hint">Niente password: ti mandiamo un codice di 6 cifre. Se è il tuo primo accesso, l&apos;account si crea da solo.</p>
    </form>
  ) : (
    <form className="auth-form" onSubmit={verify}>
      <p className="small">
        Abbiamo mandato un codice a <strong>{email}</strong>. Controlla anche lo spam.
      </p>
      {hint && <p className="field-hint">{hint}</p>}
      <label className="field">
        Codice di 6 cifre
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          required
          maxLength={8}
          className="code-input"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" disabled={busy || code.length < 6}>
        {busy ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
        Entra
      </button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setStep("email"); setCode(""); setError(null); }}>
        Usa un&apos;altra email
      </button>
    </form>
  );
}
