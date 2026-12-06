import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/url";

/**
 * Robots aperto a motori di ricerca e assistenti AI: vogliamo essere letti, indicizzati e citati.
 * Le API e le pagine di servizio restano escluse.
 */
const aiAndSearchBots = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...aiAndSearchBots.map((userAgent) => ({ userAgent, allow: "/", disallow: ["/api/", "/app", "/accedi", "/abbonati"] })),
      { userAgent: "*", allow: "/", disallow: ["/api/", "/app", "/accedi", "/abbonati"] },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
