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
