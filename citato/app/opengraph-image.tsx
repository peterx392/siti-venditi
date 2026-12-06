import { ImageResponse } from "next/og";
import { ogColors } from "@/lib/brand";
import { site } from "@/lib/site";

export const alt = site.tagline;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Immagine di condivisione con il gesto del marchio: il nome evidenziato dentro una risposta. */
export default function OpenGraphImage() {
  const { bg, fg, accent, muted } = ogColors;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: bg, color: fg }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: accent, display: "flex" }} />
          {site.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, background: "#F1ECE0", color: "#1A1814", padding: 40, borderRadius: 6 }}>
          <div style={{ fontSize: 40, fontStyle: "italic" }}>“Una buona pizzeria a Bergamo?”</div>
          <div style={{ display: "flex", fontSize: 30, gap: 12, alignItems: "center" }}>
            <span>2.</span>
            <span style={{ background: accent, padding: "2px 10px", borderRadius: 4, fontWeight: 700 }}>La tua attività</span>
            <span style={{ color: "#57524A" }}>— consigliata dall&apos;AI?</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: muted }}>
          <span>{site.tagline}</span>
          <span style={{ color: accent }}>{site.domain}</span>
        </div>
      </div>
    ),
    size
  );
}
