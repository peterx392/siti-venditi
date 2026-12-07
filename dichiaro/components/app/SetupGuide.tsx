"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

export type SetupStep = {
  title: string;
  done: boolean;
  body: ReactNode;
  actions?: ReactNode;
};

/**
 * Guida "Primi passi" della Panoramica.
 * Meccanismo ripreso dal setup assistant di Salesforce Lightning (docs/design/pattern.md, onboarding): card fissa nel contesto,
 * elenco di passi con azione, indicatore di avanzamento, prova su dati d'esempio; i passi si segnano da soli dai dati,
 * solo il primo passo da fare è aperto, la guida si può comprimere e sparisce quando tutto è fatto.
 */
export function SetupGuide({ steps }: { steps: SetupStep[] }) {
  const id = useId();
  const doneCount = steps.filter((s) => s.done).length;
  const firstOpen = steps.findIndex((s) => !s.done);
  const [open, setOpen] = useState<number>(firstOpen);
  const [collapsed, setCollapsed] = useState(false);

  if (firstOpen === -1) return null;

  return (
    <section className="setup" aria-labelledby={`${id}-t`}>
      <div className="setup-head">
        <div>
          <h2 className="h3 setup-title" id={`${id}-t`}>
            Primi passi
          </h2>
          <p className="setup-count">
            {doneCount} di {steps.length} passi completati
          </p>
        </div>
        <button
          type="button"
          className="icon-btn setup-collapse"
          aria-expanded={!collapsed}
          aria-controls={`${id}-list`}
          aria-label={collapsed ? "Mostra i primi passi" : "Comprimi i primi passi"}
          onClick={() => setCollapsed((c) => !c)}
        >
          <ChevronDown size={18} aria-hidden="true" className={collapsed ? "" : "is-flipped"} />
        </button>
      </div>
      <div className="setup-bar" aria-hidden="true">
        {steps.map((s, i) => (
          <span key={i} className={s.done ? "is-done" : ""} />
        ))}
      </div>

      {!collapsed && (
        <ol className="setup-list" id={`${id}-list`}>
          {steps.map((s, i) => {
            const isOpen = open === i;
            return (
              <li key={i} className={`setup-step${s.done ? " is-done" : ""}${isOpen ? " is-open" : ""}`}>
                <button
                  type="button"
                  className="setup-toggle"
                  aria-expanded={isOpen}
                  aria-controls={`${id}-s${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  <span className="setup-mark" aria-hidden="true">
                    {s.done ? <Check size={14} strokeWidth={3} /> : null}
                  </span>
                  <span className="setup-num mono" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="setup-step-title">{s.title}</span>
                  <span className="setup-state">{s.done ? "Fatto" : "Da fare"}</span>
                  <ChevronDown size={16} aria-hidden="true" className={`setup-chev${isOpen ? " is-flipped" : ""}`} />
                </button>
                {isOpen && (
                  <div className="setup-body" id={`${id}-s${i}`}>
                    <div className="setup-text">{s.body}</div>
                    {s.actions && <div className="row-actions">{s.actions}</div>}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
