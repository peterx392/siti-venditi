import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { absoluteUrl } from "@/lib/url";

export default function sitemap(): MetadataRoute.Sitemap {
  // Date reali dell'ultima modifica di ogni pagina (prima tutte uguali alla data della build).
  // Da aggiornare quando una pagina cambia nei contenuti.
  const d = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const latestGuide = guides.reduce((m, g) => (g.updated > m ? g.updated : m), "2026-01-01");
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: d("2026-12-07"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/demo"), lastModified: d("2026-12-07"), changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/casi-studio"), lastModified: d("2026-12-08"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/guide"), lastModified: d(latestGuide.slice(0, 10)), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/contatti"), lastModified: d("2026-12-06"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/privacy"), lastModified: d("2026-12-07"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/termini"), lastModified: d("2026-12-06"), changeFrequency: "yearly", priority: 0.2 },
  ];
  return [
    ...pages,
    ...guides.map((g) => ({
      url: absoluteUrl(`/guide/${g.slug}`),
      lastModified: new Date(g.updated),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
