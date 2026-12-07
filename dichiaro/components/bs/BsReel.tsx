import { Icon } from "@/components/Icon";
import type { BsReelCard } from "./types";

/**
 * Carosello curvo dell'apertura: le schede stanno su un cilindro visto dall'interno, quindi quelle ai lati
 * si avvicinano e si inclinano verso chi guarda. Ruota piano da solo, solo CSS (transform 3D), niente JS.
 * Con prefers-reduced-motion resta fermo. Bordi sfumati nel nero a destra e a sinistra.
 */
export function BsReel({ cards, label }: { cards: BsReelCard[]; label: string }) {
  return (
    <div className="bs-reel" role="img" aria-label={label}>
      <div className="bs-reel-ring" style={{ ["--n" as string]: cards.length }}>
        {cards.map((c, i) => (
          <div
            key={i}
            className={`bs-reel-card is-${c.kind}`}
            style={{ ["--i" as string]: i, ["--bg" as string]: c.bg, ["--fg" as string]: c.kind === "word" ? c.fg : "#000" }}
          >
            {c.kind === "word" ? (
              <>
                <span className={`bs-reel-word ${c.word.length > 8 ? "is-long" : ""}`}>
                  {c.icon ? <Icon name={c.icon} size={34} /> : null}
                  {c.word}
                </span>
                {c.note ? <span className="bs-reel-note">{c.note}</span> : null}
              </>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={c.img.src}
                alt=""
                width={c.img.w}
                height={c.img.h}
                loading={i < 4 ? "eager" : "lazy"}
                decoding="async"
                className={c.img.mobile ? "is-phone" : ""}
                style={c.img.pos ? { objectPosition: c.img.pos } : undefined}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
