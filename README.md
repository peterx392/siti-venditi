# Tre siti pronti per Vercel

| Cartella | Prodotto | Cosa vende | Demo AI |
|---|---|---|---|
| `inordine/` | Inordine | Ordini da email, PDF e foto direttamente nel gestionale | Estrazione ordine + abbinamento al catalogo |
| `dichiaro/` | Dichiaro | Fascicolo PPWR per distributori di imballaggi | Analisi scheda tecnica + checklist + email al fornitore |
| `citato/` | Citato | Visibilità nelle risposte delle AI (GEO) | Audit gratuito con punteggio e 5 azioni |

Ogni cartella è un progetto Next.js indipendente: su Vercel crei **tre progetti**, uno per cartella
(impostando "Root Directory" sulla cartella se metti tutto in un unico repository).

Passi rapidi:
1. Crea un progetto Supabase in UE ed esegui una volta `inordine/supabase/migrations/0001_init.sql` (è identico nei tre siti).
2. Per ogni sito imposta su Vercel: `ANTHROPIC_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `IP_HASH_SALT`, `NEXT_PUBLIC_SITE_URL`.
3. Sostituisci i dati legali segnaposto in `lib/site.ts` e fai verificare privacy e termini.

Dettagli in ogni `README.md`.

## App per abbonati (dicembre 2026)

Ogni sito ora ha un'area clienti su `/app`, aperta solo a chi ha un abbonamento attivo:

| Sito | App | Cosa fa |
|---|---|---|
| Inordine | `/app` | Catalogo in CSV, lettura AI degli ordini (testo, PDF, foto), revisione riga per riga, memoria delle correzioni per cliente, export CSV ed Easyfatt, inoltro email (piano Pro) |
| Dichiaro | `/app` | Fascicolo PPWR per articolo, analisi AI delle schede dei fornitori, checklist con riferimenti, richieste ai fornitori con solleciti, link per i clienti (piano Pro) |
| Citato | `/app` | Profilo attività, domande dei clienti, controlli con Claude/ChatGPT/Perplexity/Gemini e ricerca web, punteggio, concorrenti, fonti, piano d'azione, controllo automatico mensile |

Il progetto di ogni app (problemi, soluzioni, schermate) è in `<sito>/docs/prodotto.md`.

### Come attivarle
1. **Supabase**: esegui `supabase/migrations/0001_init.sql` e poi `0002_app.sql` nel SQL Editor. In *Authentication → Email Templates → Magic Link* aggiungi il codice `{{ .Token }}` al testo dell'email (l'accesso usa un codice di 6 cifre).
2. **Stripe**: crea un endpoint webhook per ogni sito verso `https://<dominio>/api/stripe/webhook` con gli eventi `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Attiva il portale clienti in *Settings → Billing → Customer portal*. I prezzi sono definiti nel codice (`lib/app-config.ts`), IVA esclusa.
3. **Vercel**: per ogni progetto imposta `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (`SESSION_SECRET` e `IP_HASH_SALT` sono facoltative: se mancano vengono derivate dalla chiave service role), `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`. Per Citato anche `CRON_SECRET` e, se vuoi più assistenti, `OPENAI_API_KEY`, `PERPLEXITY_API_KEY`, `GEMINI_API_KEY`.

### Provarle in locale senza servizi esterni
`LOCAL_DB=1 npm run build && LOCAL_DB=1 npm start`, poi accedi con qualsiasi email e codice `000000`: l'abbonamento si attiva senza pagamento e i dati finiscono in `.data/`.

### Costi da tenere d'occhio
Ogni ordine letto (Inordine) e ogni scheda analizzata (Dichiaro) è una chiamata AI. Un controllo di Citato fa una chiamata con ricerca web per ogni domanda e per ogni assistente: i limiti dei piani in `lib/app-config.ts` tengono il costo sotto il prezzo.

### Stato al 7 dicembre 2026
- Progetto Supabase `siti-vendita` (eu-central-1) creato, con le migrazioni 0001 e 0002 già applicate e il bucket `fascicoli`.
- Su Vercel sono già impostate `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `NEXT_PUBLIC_SITE_URL` nei tre progetti.
- `SUPABASE_SERVICE_ROLE_KEY` e `ANTHROPIC_API_KEY` già inserite nei tre progetti (conferma di Pietro, 8/12/2026).
- Da fare a mano: `CRON_SECRET` in Citato, SMTP personalizzato e codice `{{ .Token }}` nel modello email di Supabase Auth, Stripe.
