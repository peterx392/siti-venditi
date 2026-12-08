"use client";

import { track } from "@vercel/analytics";
import { ArrowRight, CircleCheck, CircleX, LoaderCircle, Radar, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

type Profile = "locale" | "brand" | "b2b";
type Result = {
  brand: string;
  host: string;
  score: number;
  techScore: number | null;
  breakdown: { label: string; weight: number; value: number }[];
  checks: { id: string; label: string; ok: boolean; detail: string; fix?: string }[];
  answers: {
    question: string;
    text: string;
    error?: string;
    mentioned: boolean;
    siteCited: boolean;
    position: number | null;
    tone: string;
    competitors: string[];
    sources: { url: string; title: string }[];
  }[];
  topSources: { domain: string; count: number }[];
  summary: string;
  actions: { titolo: string; perche: string; come: string; impatto: string }[];
  needles: string[];
};

const profiles: { id: Profile; label: string; sector: string }[] = [
  { id: "locale", label: "Attività locale", sector: "pizzeria" },
  { id: "brand", label: "Brand / e-commerce", sector: "cosmetici naturali" },
  { id: "b2b", label: "Azienda B2B", sector: "imballaggi industriali" },
];

const steps = ["Leggo il tuo sito", "Faccio le domande all'AI con ricerca web", "Controllo chi viene consigliato", "Preparo le azioni"];

function Ring({ value, label }: { value: number; label: string }) {
  const r = 64;
  const c = 2 * Math.PI * r;
  const [offset, setOffset] = useState(c);
  useEffect(() => {
    const t = setTimeout(() => setOffset(c * (1 - value / 100)), 50);
    return () => clearTimeout(t);
  }, [c, value]);
  return (
    <div className="ring" role="img" aria-label={`${label}: ${value} su 100`}>
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r={r} fill="none" stroke="var(--surface-hover)" strokeWidth="10" />
        <circle
          className="fg-arc"
          cx="75"
          cy="75"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ring-label">
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function highlight(text: string, needles: string[]): ReactNode[] {
  if (!needles.length) return [text.replace(/\*\*(.+?)\*\*/g, "$1")];
  const out: ReactNode[] = [];
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    const norm = line.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const hit = needles.some((n) => norm.replace(/[^a-z0-9]+/g, " ").includes(n));
    const clean = line.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#+\s*/, "");
    out.push(hit ? <mark key={i}>{clean}</mark> : <span key={i}>{clean}</span>);
    if (i < lines.length - 1) out.push("\n");
  });
  return out;
}

export function Demo() {
  const [profile, setProfile] = useState<Profile>("locale");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!loading) return;
    setStep(0);
    const t = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 9000);
    return () => clearInterval(t);
  }, [loading]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: f.get("brand"),
          website: f.get("website"),
          city: f.get("city"),
          sector: f.get("sector"),
          email: f.get("email"),
          consent: f.get("consent") === "on",
          profile,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Audit non riuscito");
      setResult(json);
      track("demo_completata");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audit non riuscito");
    } finally {
      setLoading(false);
    }
  }

  const sector = profiles.find((p) => p.id === profile)!.sector;

  return (
    <div className="demo-grid">
      <form className="panel" onSubmit={onSubmit}>
        <div className="panel-title">
          <h2>1 · La tua attività</h2>
        </div>
        <div className="segmented" role="group" aria-label="Tipo di attività">
          {profiles.map((p) => (
            <button key={p.id} type="button" aria-pressed={profile === p.id} onClick={() => setProfile(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        <div className="lead-form mt-32">
          <label className="field">
            <span>Nome dell&apos;attività o del marchio</span>
            <input name="brand" required placeholder="Es. Pizzeria Da Mario" />
          </label>
          <label className="field">
            <span>Sito web</span>
            <input name="website" placeholder="www.tuosito.it (se ce l'hai)" inputMode="url" />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Settore</span>
              <input name="sector" required placeholder={`Es. ${sector}`} key={profile} />
            </label>
            <label className="field">
              <span>Città {profile === "brand" ? "(facoltativa)" : ""}</span>
              <input name="city" required={profile === "locale"} placeholder="Es. Bergamo" />
            </label>
          </div>
          <label className="field">
            <span>Email per ricevere il report</span>
            <input name="email" type="email" required autoComplete="email" placeholder="tu@azienda.it" />
          </label>
          <label className="check">
            <input type="checkbox" name="consent" required />
            <span>
              Acconsento al trattamento dei dati per ricevere il report e un ricontatto, come da <Link href="/privacy">informativa</Link>.
            </span>
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Radar size={18} aria-hidden="true" />}
            {loading ? "Audit in corso…" : "Avvia l'audit gratuito"}
          </button>
          <p className="small muted" style={{ margin: 0 }}>
            Ci vuole circa un minuto. Massimo 2 audit al giorno.
          </p>
        </div>
      </form>

      <div className="panel" aria-live="polite">
        <div className="panel-title">
          <h2>2 · Cosa dice l&apos;AI di te</h2>
        </div>

        {!result && !loading && !error && (
          <div className="clip" style={{ boxShadow: "none" }}>
            <div className="clip-kicker">
              <span>Così apparirà il tuo report</span>
              <span>Esempio</span>
            </div>
            <p className="clip-q">Qual è il miglior {sector} nella tua città?</p>
            <ol className="clip-list" style={{ listStyle: "none" }}>
              <li style={{ opacity: 1, animation: "none" }}>
                <span className="n">1.</span>
                <span><strong>Un concorrente</strong>: citato dalle recensioni su Google Maps.</span>
              </li>
              <li style={{ opacity: 1, animation: "none" }}>
                <span className="n">2.</span>
                <span><strong className="hl">La tua attività?</strong> Lo scopriamo in circa un minuto.</span>
              </li>
            </ol>
            <p className="clip-foot">Punteggio, risposte, fonti citate e 5 azioni da fare.</p>
          </div>
        )}

        {loading && (
          <ol className="check-list" aria-label="Avanzamento">
            {steps.map((s, i) => (
              <li key={s}>
                {i < step ? (
                  <CircleCheck size={18} className="ok" aria-hidden="true" />
                ) : i === step ? (
                  <LoaderCircle size={18} className="spin" aria-hidden="true" />
                ) : (
                  <span />
                )}
                <span className={i <= step ? "strong" : "muted"}>{s}</span>
              </li>
            ))}
          </ol>
        )}

        {error && (
          <div className="alert alert-err" role="alert">
            <TriangleAlert size={18} aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {result && (
          <>
            <div className="score-row">
              <Ring value={result.score} label="visibilità AI" />
              <div className="bars">
                {result.breakdown.map((b) => (
                  <div key={b.label}>
                    <div className="bar-label">
                      <span>{b.label}</span>
                      <span className="tabular">
                        {Math.round(b.value * b.weight)}/{b.weight}
                      </span>
                    </div>
                    <div className="bar">
                      <span style={{ width: `${Math.max(b.value * 100, 2)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {result.summary && <p className="result-block">{result.summary}</p>}

            <div className="result-block">
              <h3>Le risposte dell&apos;AI</h3>
              {result.answers.map((a) => (
                <div key={a.question} className="answer-card">
                  <p className="q">{a.question}</p>
                  <div className="actions-row" style={{ marginTop: 0 }}>
                    {a.error ? (
                      <span className="badge badge-neutral">nessuna risposta</span>
                    ) : a.mentioned ? (
                      <span className="badge badge-ok">ti nomina{a.position ? ` · posizione ${a.position}` : ""}</span>
                    ) : (
                      <span className="badge badge-err">non ti nomina</span>
                    )}
                    {a.siteCited && <span className="badge badge-ok">cita il tuo sito</span>}
                    {a.competitors.length > 0 && <span className="badge badge-neutral">consiglia: {a.competitors.slice(0, 3).join(", ")}</span>}
                  </div>
                  {a.text && <p className="a">{highlight(a.text, result.needles)}</p>}
                </div>
              ))}
            </div>

            {result.topSources.length > 0 && (
              <div className="result-block">
                <h3>Le fonti da cui pesca l&apos;AI</h3>
                <div className="actions-row" style={{ marginTop: 0 }}>
                  {result.topSources.map((s) => (
                    <span key={s.domain} className="badge badge-neutral">
                      {s.domain} · {s.count}
                    </span>
                  ))}
                </div>
                <p className="small muted" style={{ marginTop: 8 }}>
                  Farti nominare su queste fonti è spesso l&apos;azione con più impatto.
                </p>
              </div>
            )}

            {result.techScore !== null && (
            <div className="result-block">
              <h3>Prontezza tecnica del sito · {result.techScore}/100</h3>
              <ul className="check-list">
                {result.checks.map((c) => (
                  <li key={c.id}>
                    {c.ok ? <CircleCheck size={18} className="ok" aria-hidden="true" /> : <CircleX size={18} className="ko" aria-hidden="true" />}
                    <span>
                      <span className="strong">{c.label}</span>
                      <br />
                      <span className="muted">{c.detail}</span>
                      {!c.ok && c.fix && (
                        <>
                          <br />
                          <span className="small">Come sistemare: {c.fix}</span>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            )}

            {result.actions.length > 0 && (
              <div className="result-block">
                <h3>Le 5 azioni da fare</h3>
                {result.actions.map((a) => (
                  <div key={a.titolo} className="action-item">
                    <p className="strong">
                      {a.titolo}{" "}
                      <span className={`badge ${a.impatto === "alto" ? "badge-ok" : "badge-neutral"}`}>impatto {a.impatto}</span>
                    </p>
                    <p className="muted">{a.perche}</p>
                    <p>{a.come}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="actions-row">
              <Link href="/abbonati?piano=locale" className="btn btn-primary btn-sm">
                Attiva il monitoraggio mensile <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/guide/comparire-risposte-chatgpt-claude-guida-geo" className="btn btn-secondary btn-sm">
                Leggi la guida GEO
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
