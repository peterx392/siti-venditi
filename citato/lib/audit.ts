import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export type TechCheck = {
  id: string;
  label: string;
  ok: boolean;
  detail: string;
  weight: number;
  /** Come si sistema, in parole semplici (assente nei controlli salvati prima di dicembre 2026). */
  fix?: string;
  /** Area del controllo: Trovabilità, AI, Dati, Contatti, Social, Esperienza. */
  group?: string;
};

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
async function get(
  url: string,
  maxBytes = 1_500_000,
): Promise<{ status: number; text: string; type: string; finalUrl: string; robotsHeader: string; ms: number } | null> {
  try {
    const t0 = Date.now();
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
        robotsHeader: res.headers.get("x-robots-tag") || "",
        ms: Date.now() - t0,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/** Restituisce i bot bloccati con "Disallow: /" (regole specifiche o jolly); di default i bot delle AI. */
export function blockedBots(robots: string, bots: string[] = AI_BOTS): string[] {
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
  return bots.filter((bot) => {
    const own = groups.find((g) => g.agents.includes(bot.toLowerCase()));
    if (own) return blocksAll(own);
    return star ? blocksAll(star) : false;
  });
}

/** Tipi JSON-LD presenti e proprietà dei nodi che descrivono l'attività (indirizzo, telefono, sameAs...). */
function jsonLdInfo(html: string): { types: string[]; props: Set<string> } {
  const props = new Set<string>();
  const types = jsonLdTypes(html, (o) => Object.keys(o).forEach((k) => props.add(k)));
  return { types, props };
}

function jsonLdTypes(html: string, onOrg?: (o: Record<string, unknown>) => void): string[] {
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
          if (onOrg && [t].flat().some((x) => typeof x === "string" && ORG_RE.test(x))) onOrg(o);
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

const ORG_RE = /Organization|LocalBusiness|Store|Restaurant|Product|Corporation|ProfessionalService|Service$|Shop$|Salon$|Hotel|BedAndBreakfast|Dentist|Clinic|Bakery|Agent$|Repair$|Business$/i;

const meta = (html: string, name: string) =>
  html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)["']`, "i"))?.[1] ||
  html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`, "i"))?.[1] ||
  "";

export async function technicalAudit(url: URL, kind?: "locale" | "brand" | "b2b") {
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
  const { types, props } = jsonLdInfo(html);
  const orgTypes = types.filter((t) => ORG_RE.test(t));
  const robotsOk = !!robots && robots.status === 200 && !/text\/html/i.test(robots.type);
  const blocked = robotsOk ? blockedBots(robots!.text) : [];
  const searchBlocked = robotsOk ? blockedBots(robots!.text, ["Googlebot", "Bingbot"]) : [];
  const noindex = /noindex/i.test(meta(html, "robots")) || /noindex/i.test(meta(html, "googlebot")) || /noindex/i.test(home?.robotsHeader || "");
  const textOnly = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const ogTitle = meta(html, "og:title");
  const ogImage = meta(html, "og:image");
  const socials = [...new Set((html.match(/https?:\/\/(?:www\.)?(instagram|facebook|tiktok|linkedin|youtube|x|twitter)\.com\/[^"'\s<>]+/gi) || []).map((u) => u.replace(/^https?:\/\/(www\.)?/i, "").split(".")[0].toLowerCase()))];
  const tel = /href=["']tel:/i.test(html);
  const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const vat = /(p\.?\s?iva|partita\s+iva|vat|c\.?\s?f\.?\s*e\s*p\.?\s?iva)[^0-9]{0,30}(it)?\s?\d{11}/i.test(textOnly);
  const maps = /google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\./i.test(html);
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const withAlt = imgs.filter((i) => /\balt=["'][^"']{3,}["']/i.test(i)).length;
  const ms = home?.ms ?? 0;
  const local = kind === "locale";
  const missingProps = ["address", "telephone", ...(local ? ["openingHours"] : []), "sameAs"].filter((k) => !props.has(k) && !(k === "openingHours" && props.has("openingHoursSpecification")));

  const checks: TechCheck[] = [
    {
      id: "reach",
      group: "Trovabilità",
      label: "Il sito risponde",
      ok: !!home && home.status < 400,
      detail: home ? `Stato HTTP ${home.status}` : "Il sito non ha risposto entro 8 secondi",
      fix: "Controlla con chi gestisce l'hosting che il sito sia online e che l'indirizzo sia giusto.",
      weight: 10,
    },
    {
      id: "index",
      group: "Trovabilità",
      label: "La home può comparire su Google e Bing",
      ok: !noindex && searchBlocked.length === 0,
      detail: noindex ? "La pagina contiene l'istruzione «noindex»: i motori non la mostrano" : searchBlocked.length ? `Bloccati nel robots.txt: ${searchBlocked.join(", ")}` : "Nessun blocco per Googlebot e Bingbot",
      fix: "Togli «noindex» dalle impostazioni del sito (in WordPress: Impostazioni › Lettura, togli la spunta «Scoraggia i motori di ricerca») e le righe Disallow: / per Googlebot o Bingbot nel robots.txt.",
      weight: 15,
    },
    {
      id: "https",
      group: "Trovabilità",
      label: "Connessione sicura (HTTPS)",
      ok: (home?.finalUrl || url.toString()).startsWith("https://"),
      detail: "Le AI e i motori di ricerca preferiscono siti in HTTPS",
      fix: "Attiva il certificato SSL gratuito dal pannello dell'hosting e fai reindirizzare http:// verso https://.",
      weight: 8,
    },
    {
      id: "bots",
      group: "AI",
      label: "I bot delle AI possono leggere il sito",
      ok: blocked.length === 0,
      detail: blocked.length ? `Bloccati nel robots.txt: ${blocked.join(", ")}` : "Nessun bot AI principale bloccato",
      fix: "Nel file robots.txt togli i blocchi per OAI-SearchBot (ricerca di ChatGPT), PerplexityBot, Claude-SearchBot e Google-Extended. Puoi continuare a bloccare i bot di addestramento come GPTBot se preferisci: non servono per comparire nelle risposte con ricerca.",
      weight: 15,
    },
    {
      id: "text",
      group: "AI",
      label: "Il contenuto è leggibile senza JavaScript",
      ok: textOnly.length > 400,
      detail: `${textOnly.length.toLocaleString("it-IT")} caratteri di testo nell'HTML iniziale${textOnly.length <= 400 ? ": molti bot AI non eseguono JavaScript" : ""}`,
      fix: "Molti bot delle AI leggono solo l'HTML iniziale. Chiedi a chi ha fatto il sito di generare le pagine lato server (o in statico) invece di costruirle solo con JavaScript.",
      weight: 10,
    },
    {
      id: "llms",
      group: "AI",
      label: "File llms.txt",
      ok: !!llms && llms.status === 200 && !/text\/html/i.test(llms.type) && llms.text.length > 20,
      detail: "Facoltativo: un riassunto del sito pensato per gli assistenti AI",
      fix: "Facoltativo. Crea un file di testo /llms.txt con chi sei, cosa fai, dove e i link alle pagine principali.",
      weight: 2,
    },
    {
      id: "title",
      group: "Trovabilità",
      label: "Titolo e descrizione della pagina",
      ok: title.length >= 10 && description.length >= 50,
      detail: title ? `Titolo: "${title.slice(0, 80)}"${description ? "" : " · descrizione mancante"}` : "Titolo mancante",
      fix: "Titolo sotto i 60 caratteri con attività e città (es. «Pizzeria Da Gino · Pizza napoletana a Bergamo»), descrizione di 120-155 caratteri che dica cosa trovi e perché scegliere te.",
      weight: 8,
    },
    {
      id: "schema",
      group: "Dati",
      label: "Dati strutturati sull'attività (JSON-LD)",
      ok: orgTypes.length > 0,
      detail: types.length ? `Tipi trovati: ${types.slice(0, 6).join(", ")}` : "Nessun dato strutturato trovato",
      fix: "Copia il codice pronto da Kit visibilità › Dati dell'attività e incollalo nella home.",
      weight: 10,
    },
    {
      id: "schema-full",
      group: "Dati",
      label: local ? "Indirizzo, telefono, orari e profili nei dati strutturati" : "Indirizzo, telefono e profili nei dati strutturati",
      ok: orgTypes.length > 0 && missingProps.length === 0,
      detail: orgTypes.length ? (missingProps.length ? `Mancano: ${missingProps.join(", ")}` : "Completi") : "Prima servono i dati strutturati",
      fix: "Il codice generato in Kit visibilità contiene già address, telephone, openingHours e sameAs: sostituisci quello attuale.",
      weight: 5,
    },
    {
      id: "contacts",
      group: "Contatti",
      label: local ? "Telefono cliccabile e mappa" : "Telefono cliccabile",
      ok: tel && (!local || maps),
      detail: `${tel ? "Link tel: presente" : "Nessun numero cliccabile"}${local ? ` · ${maps ? "mappa o indicazioni presenti" : "nessun link a Google Maps"}` : ""}`,
      fix: "Scrivi il numero come link (<a href=\"tel:+39...\">) e, per un'attività locale, aggiungi il link «Indicazioni» alla tua scheda Google Maps nella pagina contatti.",
      weight: 5,
    },
    {
      id: "vat",
      group: "Contatti",
      label: "Partita IVA visibile",
      ok: vat,
      detail: vat ? "Trovata nel testo della home" : "Non trovata nel testo della home",
      fix: "Aggiungi ragione sociale, sede e P.IVA nel piè di pagina: per le imprese italiane è un obbligo ed è un segnale di affidabilità.",
      weight: 4,
    },
    {
      id: "social",
      group: "Social",
      label: "Collegamenti ai profili social",
      ok: socials.length > 0,
      detail: socials.length ? `Trovati: ${socials.join(", ")}` : "Nessun link a profili social",
      fix: "Metti nel footer i link ai tuoi profili e gli stessi indirizzi nel campo sameAs dei dati strutturati.",
      weight: 4,
    },
    {
      id: "og",
      group: "Social",
      label: "Anteprima per social e chat (Open Graph)",
      ok: !!ogTitle && !!ogImage,
      detail: `${ogTitle ? "og:title presente" : "og:title mancante"} · ${ogImage ? "og:image presente" : "og:image mancante"}`,
      fix: "Quando qualcuno condivide il sito su WhatsApp o Facebook compare un'anteprima: aggiungi og:title, og:description e og:image (1200×630) con un plugin SEO o nel tema.",
      weight: 4,
    },
    {
      id: "mobile",
      group: "Esperienza",
      label: "Pagina adatta al telefono",
      ok: viewport,
      detail: viewport ? "Meta viewport presente" : "Meta viewport mancante: su telefono la pagina può apparire rimpicciolita",
      fix: "Aggiungi <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> nell'head e verifica il sito da telefono.",
      weight: 4,
    },
    {
      id: "speed",
      group: "Esperienza",
      label: "Il server risponde in fretta",
      ok: !!home && ms < 1500,
      detail: home ? `Prima risposta in ${(ms / 1000).toLocaleString("it-IT", { maximumFractionDigits: 1 })} s` : "Nessuna risposta",
      fix: "Oltre 1,5 secondi i bot e le persone aspettano troppo: attiva la cache, comprimi le immagini e valuta un hosting più veloce. Misura con PageSpeed Insights.",
      weight: 4,
    },
    {
      id: "alt",
      group: "Esperienza",
      label: "Immagini descritte (testo alternativo)",
      ok: imgs.length === 0 || withAlt / imgs.length >= 0.7,
      detail: imgs.length ? `${withAlt} immagini su ${imgs.length} con testo alternativo` : "Nessuna immagine nella home",
      fix: "Descrivi ogni immagine nel campo «testo alternativo» (es. «pizza margherita con bufala, forno a legna»): serve a chi usa lettori di schermo e a far capire le foto ai motori.",
      weight: 3,
    },
    {
      id: "h1",
      group: "Trovabilità",
      label: "Un titolo principale (H1) chiaro",
      ok: h1Count === 1,
      detail: `${h1Count} titoli H1 nella home`,
      fix: "Una sola intestazione H1 per pagina, che dica cosa fai e dove.",
      weight: 3,
    },
    {
      id: "sitemap",
      group: "Trovabilità",
      label: "Sitemap XML",
      ok: !!sitemap && sitemap.status === 200 && /<(urlset|sitemapindex)/i.test(sitemap.text),
      detail: "Aiuta i bot a trovare tutte le pagine",
      fix: "Generala con un plugin SEO o con il tuo CMS e inviala in Google Search Console e Bing Webmaster Tools.",
      weight: 4,
    },
    {
      id: "lang",
      group: "Trovabilità",
      label: "Lingua dichiarata e URL canonico",
      ok: lang.toLowerCase().startsWith("it") && canonical,
      detail: `${lang ? `lang="${lang}"` : "lingua non dichiarata"} · ${canonical ? "canonical presente" : "canonical mancante"}`,
      fix: "Nel tag <html> metti lang=\"it\" e in ogni pagina un <link rel=\"canonical\"> all'indirizzo principale della pagina.",
      weight: 3,
    },
  ];

  const total = checks.reduce((s, c) => s + c.weight, 0);
  const score = Math.round((checks.reduce((s, c) => s + (c.ok ? c.weight : 0), 0) / total) * 100);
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
