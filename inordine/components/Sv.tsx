import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/** Divide un testo in parole (per l'entrata parola per parola e per l'accensione allo scorrimento). */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  let i = from;
  return (
    <>
      {text.split(/(\s+)/).map((part, k) =>
        /^\s*$/.test(part) ? (
          part
        ) : (
          <span key={k} className="w" style={{ ["--wi" as string]: i++ }}>
            <span>{part}</span>
          </span>
        )
      )}
    </>
  );
}

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Titolo in due toni (nero + grigio) diviso in parole. */
export function TwoTone({ a, b }: { a: string; b?: string }) {
  return (
    <>
      <Words text={a} />
      {b ? (
        <>
          {" "}
          <span className="sv-dim">
            <Words text={b} from={countWords(a)} />
          </span>
        </>
      ) : null}
    </>
  );
}

export type Tone = "t1" | "t2" | "t3" | "t4" | "ink" | "gray";

export type TileData = { tone: Tone; label: string; title: string; body: ReactNode };

/** Una tessera del nastro: etichetta, un pezzo d'interfaccia, il titolo in basso. */
function Tile({ tone, label, title, body }: TileData) {
  return (
    <figure className="sv-tile" data-tone={tone} style={{ margin: 0 }}>
      <p className="sv-tile-label">{label}</p>
      <div className="sv-mini">{body}</div>
      <figcaption className="sv-tile-title">{title}</figcaption>
    </figure>
  );
}

/** Nastro di tessere che scorre piano (fermo con prefers-reduced-motion, in pausa al passaggio del mouse). */
export function Rail({ tiles, label, note }: { tiles: TileData[]; label: string; note?: ReactNode }) {
  return (
    <>
      <div className="sv-rail" role="region" aria-label={label}>
        <div className="sv-rail-track">
          <div className="sv-rail-group">
            {tiles.map((t) => (
              <Tile key={t.title} {...t} />
            ))}
          </div>
          <div className="sv-rail-group" aria-hidden="true" inert>
            {tiles.map((t) => (
              <Tile key={t.title} {...t} />
            ))}
          </div>
        </div>
      </div>
      {note ? (
        <div className="sv-wrap">
          <p className="sv-small sv-rail-note">{note}</p>
        </div>
      ) : null}
    </>
  );
}

/** Intestazione di sezione: titolo grande a sinistra, introduzione a destra. */
export function Head({ id, label, title, intro, solo }: { id: string; label?: string; title: ReactNode; intro?: ReactNode; solo?: boolean }) {
  return (
    <Reveal>
      <div className={`sv-head ${solo ? "sv-head--solo" : ""}`}>
        {label ? <p className="sv-label">{label}</p> : null}
        <h2 id={id} className={`sv-h2 ${typeof title === "string" ? "sv-rise" : ""}`}>
          {typeof title === "string" ? <Words text={title} /> : title}
        </h2>
        {intro ? <p className="sv-lead">{intro}</p> : null}
      </div>
    </Reveal>
  );
}

export type StackItem = { title: string; text: string; tone: Tone; visual: ReactNode };

/** Passaggi come carte grandi che si impilano mentre scorri. */
export function Stack({ items }: { items: StackItem[] }) {
  return (
    <ol className="sv-stack">
      {items.map((s, i) => (
        <li key={s.title} className="sv-card" data-tone={s.tone} data-sv-inview style={{ ["--i" as string]: i }}>
          <div>
            <span className="sv-card-n">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="sv-h3">{s.title}</h3>
            <p className="sv-card-text">{s.text}</p>
          </div>
          <div className="sv-card-visual">{s.visual}</div>
        </li>
      ))}
    </ol>
  );
}

export type Fact = { value: string; text: string; source?: { label: string; url: string } };

export function Facts({ items, label }: { items: Fact[]; label: string }) {
  return (
    <div className="sv-facts" role="list" aria-label={label}>
      {items.map((f, i) => (
        <Reveal key={f.value} delay={i * 80}>
          <div className="sv-fact" role="listitem">
            <span className="sv-num">
              <span aria-hidden="true" data-sv-count>
                {f.value}
              </span>
              <span className="sv-sr">{f.value}</span>
            </span>
            <p>{f.text}</p>
            {f.source ? (
              <a href={f.source.url} target="_blank" rel="noopener noreferrer">
                Fonte: {f.source.label}
              </a>
            ) : null}
          </div>
        </Reveal>
      ))}
    </div>
  );
}
