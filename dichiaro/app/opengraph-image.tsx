import { ImageResponse } from "next/og";
import { ogColors } from "@/lib/brand";
import { site } from "@/lib/site";

export const alt = site.tagline;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const { bg, fg, accent, muted } = ogColors;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: bg,
          color: fg,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 700 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: accent, display: "flex" }} />
          {site.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, lineHeight: 1.05, letterSpacing: -2, fontWeight: 700, maxWidth: 1000 }}>
            {site.tagline}
          </div>
          <div style={{ fontSize: 28, color: muted, maxWidth: 950 }}>{site.description}</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: accent }}>{site.domain}</div>
      </div>
    ),
    size
  );
}
