import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export type TechCheck = { id: string; label: string; ok: boolean; detail: string; weight: number };

const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended"];

function isPrivateIp(ip: string): boolean {
  if (ip.includes(":")) {
    const l = ip.toLowerCase();
    return l === "::1" || l.startsWith("fc") || l.startsWith("fd") || l.startsWith("fe80") || l === "::";
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

/** Normalizza l'URL inserito e blocca indirizzi interni (protezione SSRF). */
export async function safeUrl(input: string): Promise<URL> {
  let raw = input.trim();
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Indirizzo non valido");
  if (url.port && !["80", "443"].includes(url.port)) throw new Error("Indirizzo non valido");
  const host = url.hostname;
  if (isIP(host) || !host.includes(".") || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error("Inserisci il dominio pubblico del sito");
  }
  const addrs = await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("Dominio non raggiungibile");
  return url;
}

/** GET con redirect gestiti a mano: ogni salto viene ricontrollato contro gli indirizzi interni. */
async function get(url: string, maxBytes = 1_500_000): Promise<{ status: number; text: string; type: string; finalUrl: string } | null> {
  try {
    let current = url;
    for (let hop = 0; hop < 4; hop++) {
      const res = await fetch(current, {
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
        headers: { "User-Agent": "CitatoAudit/1.0 (+https://citato.it)", Accept: "text/html,text/plain,*/*" },
      });
      const location = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && location) {
        current = (await safeUrl(new URL(location, current).toString())).toString();
        continue;
      }
      const buf = await res.arrayBuffer();
      return {
        status: res.status,
        text: new TextDecoder().decode(buf.slice(0, maxBytes)),
        type: res.headers.get("content-type") || "",
        finalUrl: current,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/** Restituisce i bot AI bloccati con "Disallow: /" (regole specifiche o jolly). */
export function blockedBots(robots: string): string[] {
  const groups: { agents: string[]; rules: string[] }[] = [];
  let current: { agents: string[]; rules: string[] } | null = null;
  for (const rawLine of robots.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, "").trim();
    if (!line) continue;
    const [k, ...rest] = line.split(":");
    const key = k.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (key === "user-agent") {
      if (!current || current.rules.length) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if (current && (key === "disallow" || key === "allow")) {
      current.rules.push(`${key}:${value}`);
    }
  }
  const blocksAll = (g: { rules: string[] }) => g.rules.includes("disallow:/") && !g.rules.includes("allow:/");
  const star = groups.find((g) => g.agents.includes("*"));
  return AI_BOTS.filter((bot) => {
    const own = groups.find((g) => g.agents.includes(bot.toLowerCase()));
    if (own) return blocksAll(own);
    return star ? blocksAll(star) : false;
  });
}

function jsonLdTypes(html: string): string[] {
  const types = new Set<string>();
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    try {
      const data = JSON.parse(m[1].trim());
      const walk = (n: unknown) => {
        if (Array.isArray(n)) return n.forEach(walk);
        if (n && typeof n === "object") {
          const o = n as Record<string, unknown>;
          const t = o["@type"];
          if (typeof t === "string") types.add(t);
          if (Array.isArray(t)) t.forEach((x) => typeof x === "string" && types.add(x));
          if (o["@graph"]) walk(o["@graph"]);
        }
      };
      walk(data);
    } catch {
      /* JSON-LD non valido: lo ignoriamo */
    }
  }
  return [...types];
}

const meta = (html: string, name: string) =>
  html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)["']`, "i"))?.[1] ||
  html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`, "i"))?.[1] ||
  "";

export async function technicalAudit(url: URL) {
  const origin = url.origin;
  const [home, robots, llms, sitemap] = await Promise.all([
    get(url.toString()),
    get(`${origin}/robots.txt`, 200_000),
    get(`${origin}/llms.txt`, 200_000),
    get(`${origin}/sitemap.xml`, 200_000),
  ]);

  const html = home?.text || "";
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || "";
  const description = meta(html, "description");
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  const lang = html.match(/<html[^>]+lang=["']([^"']+)["']/i)?.[1] || "";
  const canonical = /<link[^>]+rel=["']canonical["']/i.test(html);
  const types = jsonLdTypes(html);
  const orgTypes = types.filter((t) => /Organization|LocalBusiness|Store|Restaurant|Product|Corporation|ProfessionalService/i.test(t));
  const blocked = robots && robots.status === 200 ? blockedBots(robots.text) : [];
  const textOnly = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  const checks: TechCheck[] = [
    {
      id: "reach",
      label: "Il sito risponde",
      ok: !!home && home.status < 400,
      detail: home ? `Stato HTTP ${home.status}` : "Il sito non ha risposto entro 8 secondi",
      weight: 10,
    },
    {
      id: "https",
      label: "Connessione sicura (HTTPS)",
      ok: (home?.finalUrl || url.toString()).startsWith("https://"),
      detail: "Le AI e i motori di ricerca preferiscono siti in HTTPS",
      weight: 10,
    },
    {
      id: "bots",
      label: "I bot delle AI possono leggere il sito",
      ok: blocked.length === 0,
      detail: blocked.length ? `Bloccati nel robots.txt: ${blocked.join(", ")}` : "Nessun bot AI principale bloccato",
      weight: 20,
    },
    {
      id: "text",
      label: "Il contenuto è leggibile senza JavaScript",
      ok: textOnly.length > 400,
      detail: `${textOnly.length.toLocaleString("it-IT")} caratteri di testo nell'HTML iniziale${textOnly.length <= 400 ? ": molti bot AI non eseguono JavaScript" : ""}`,
      weight: 15,
    },
    {
      id: "title",
      label: "Titolo e descrizione della pagina",
      ok: title.length >= 10 && description.length >= 50,
      detail: title ? `Titolo: "${title.slice(0, 80)}"${description ? "" : " · descrizione mancante"}` : "Titolo mancante",
      weight: 10,
    },
    {
      id: "schema",
      label: "Dati strutturati sull'attività (JSON-LD)",
      ok: orgTypes.length > 0,
      detail: types.length ? `Tipi trovati: ${types.slice(0, 6).join(", ")}` : "Nessun dato strutturato trovato",
      weight: 15,
    },
    {
      id: "h1",
      label: "Un titolo principale (H1) chiaro",
      ok: h1Count === 1,
      detail: `${h1Count} titoli H1 nella home`,
      weight: 5,
    },
    {
      id: "sitemap",
      label: "Sitemap XML",
      ok: !!sitemap && sitemap.status === 200 && /<(urlset|sitemapindex)/i.test(sitemap.text),
      detail: "Aiuta i bot a trovare tutte le pagine",
      weight: 5,
    },
    {
      id: "lang",
      label: "Lingua dichiarata e URL canonico",
      ok: lang.toLowerCase().startsWith("it") && canonical,
      detail: `${lang ? `lang="${lang}"` : "lingua non dichiarata"} · ${canonical ? "canonical presente" : "canonical mancante"}`,
      weight: 5,
    },
    {
      id: "llms",
      label: "File llms.txt",
      ok: !!llms && llms.status === 200 && !/text\/html/i.test(llms.type) && llms.text.length > 20,
      detail: "Facoltativo: un riassunto del sito pensato per gli assistenti AI",
      weight: 5,
    },
  ];

  const score = Math.round(checks.reduce((s, c) => s + (c.ok ? c.weight : 0), 0));
  return { checks, score, title, description, excerpt: textOnly.slice(0, 1500) };
}

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Trova la posizione (1 = primo) del brand negli elenchi numerati o puntati della risposta. */
export function listPosition(answer: string, needles: string[]): number | null {
  const items = answer
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => /^(\d+[.)]|[-*•])\s+/.test(l));
  const idx = items.findIndex((l) => needles.some((n) => n && normalize(l).includes(n)));
  return idx === -1 ? null : idx + 1;
}
