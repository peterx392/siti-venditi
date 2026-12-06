# Inordine

Sito di vendita per **Inordine**: automazione dell'inserimento ordini (email, PDF, foto → gestionale).
Next.js 16 (App Router) + Claude (Anthropic) + Supabase, pronto per Vercel.

## Cosa c'è dentro

- Landing completa: hero, problema, come funziona, funzionalità, sezione dedicata, prezzi, FAQ, guide, form contatti.
- **Demo AI funzionante** (`/demo`): estrazione di un ordine e abbinamento a un catalogo d'esempio (`lib/catalog.ts`).
- **SEO e GEO**: metadata, Open Graph generato, `sitemap.xml`, `robots.txt` aperto ai bot di ricerca e AI, `/llms.txt`, dati strutturati JSON-LD (Organization, WebSite, SoftwareApplication con prezzi, FAQPage, Article, BreadcrumbList), 3 guide "risposta prima" con fonti.
- Raccolta lead su Supabase (`/api/lead`) con anti-spam e limiti giornalieri sulla demo per contenere i costi AI.
- Design system in `app/globals.css` (condiviso) e `app/theme.css` (colori e font del marchio).

## Avvio in locale

```bash
npm install
cp .env.example .env.local   # poi compila le chiavi
npm run dev                   # http://localhost:3000
```

## Variabili d'ambiente

| Variabile | Obbligatoria | A cosa serve |
|---|---|---|
| `ANTHROPIC_API_KEY` | sì, per la demo | Chiave API Claude (console.anthropic.com) |
| `SUPABASE_URL` | consigliata | URL del progetto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | consigliata | Chiave service role (solo lato server, mai nel browser) |
| `NEXT_PUBLIC_SITE_URL` | in produzione | Dominio finale, es. `https://www.inordine.it` |
| `IP_HASH_SALT` | consigliata | Stringa casuale per anonimizzare gli IP |
| `DEMO_MAX_PER_DAY` | no | Prove demo al giorno per IP (default 8) |
| `ANTHROPIC_MODEL_FAST` / `ANTHROPIC_MODEL_SMART` | no | Modelli (default `claude-haiku-5-5` / `claude-sonnet-5-5`) |
| NEXT_PUBLIC_CHECKOUT_START, NEXT_PUBLIC_CHECKOUT_PRO | no | Link di pagamento Stripe dei piani. Se vuoti, i bottoni portano al form contatti |

Senza `ANTHROPIC_API_KEY` il sito funziona ma la demo mostra un messaggio "non ancora attiva".
Senza Supabase i lead vengono solo scritti nei log di Vercel.

## Supabase (una volta per tutti e tre i siti)

1. Crea un progetto Supabase **in una regione UE** (es. Frankfurt).
2. Apri SQL Editor ed esegui `supabase/migrations/0001_init.sql`.
3. Copia URL e service role key nelle variabili d'ambiente di Vercel.
4. I lead finiscono in `leads`, gli usi della demo in `demo_runs`; la vista `pipeline` li unisce.

## Deploy su Vercel

1. Carica questa cartella su un repository GitHub (o usa `npx vercel` dalla cartella).
2. Su Vercel: New Project → importa il repository → Framework: Next.js.
3. Aggiungi le variabili d'ambiente (Production e Preview) e fai Deploy.
4. `vercel.json` esegue le funzioni nella regione `fra1` (Francoforte).
5. Collega il dominio e imposta `NEXT_PUBLIC_SITE_URL`, poi rifai il deploy.

## Da personalizzare prima di vendere

- **Dati legali**: `legal` in `lib/site.ts` (ragione sociale, P.IVA, indirizzo, email). Sono segnaposto.
- **Privacy e termini** (`app/privacy`, `app/termini`): bozze da far verificare a un professionista.
- `lib/catalog.ts`: sostituisci il catalogo d'esempio con quello di un cliente pilota per demo più convincenti.
- Calcolatore: le ipotesi (220 giorni, 70% di tempo risparmiato, setup 990 €) sono in `components/product/RoiCalculator.tsx`.
- Testi, prezzi e FAQ: tutto in `lib/site.ts`; guide in `lib/guides.ts`.

## Dopo il lancio (checklist SEO/GEO)

- Registra il sito su Google Search Console e su Bing Webmaster Tools e invia la sitemap.
- Controlla che `/robots.txt` e `/llms.txt` rispondano e che i dati strutturati passino il Rich Results Test.
- Pubblica una guida nuova ogni 2-4 settimane e aggiorna la data delle esistenti quando cambiano.
- Crea profili coerenti (LinkedIn, Google Business se serve, directory di settore) con lo stesso nome e descrizione.

## Piano commerciale in breve

1. Pilota con il tuo cliente attuale (classificazione mail + ordini): misura minuti risparmiati e righe abbinate giuste.
2. Con quei numeri, proponi un pilota di 30 giorni ad altri 10 distributori della zona (Bergamo/Brescia).
3. Prezzo: setup 990 € + canone da 149 €/mese.

Nessun sito vende da solo: le prime vendite arrivano da piloti con clienti reali e dai numeri che ne ricavi.
