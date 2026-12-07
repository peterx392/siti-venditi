# Inordine · Stato SEO e GEO

Aggiornato il 7 dicembre 2026 · sito: https://inordine.vercel.app · metodo: plugin claude-seo v2.7.1 (commit f317970), sotto-skill seo-technical, seo-schema, seo-sitemap, seo-content, seo-geo, seo-agentic, seo-page. Gli script del plugin non sono stati usati (la rete di questo ambiente non raggiunge i siti): controlli fatti sul codice, sull'HTML generato in locale e sulla home pubblicata letta con WebFetch.

## Cosa è già in ordine (verificato sull'HTML generato e sul codice)
- Pagine pubbliche generate in statico (SSG), contenuto presente senza JavaScript, un solo H1 per pagina, canonical per ogni pagina.
- `robots.txt` aperto a motori di ricerca e crawler AI (OAI-SearchBot, Claude-SearchBot, PerplexityBot, GPTBot, ClaudeBot, Google-Extended…), con `/api/`, `/app`, `/accedi`, `/abbonati` esclusi; sitemap dichiarata.
- `llms.txt` con pagine, prezzi, guide e FAQ; JSON-LD Organization, WebSite, SoftwareApplication, FAQPage (nessun rich result Google per FAQ dal 2026, utile per le AI), Article e BreadcrumbList sulle guide, con citazioni delle fonti.
- Nessuna recensione o valutazione inventata nei dati strutturati.
- Da oggi Vercel Web Analytics nel codice (si attiva dal pannello Vercel, vedi sotto).

## Problemi

### Critico
- **Nessun dato di traffico.** Web Analytics non era attivo (l'API di Vercel risponde "Web Analytics not found") e Search Console non risulta verificata (nessun meta di verifica nel codice). Senza dati non si sa quali pagine portano visite e demo. Correzione: componente Analytics aggiunto nel codice il 7/12; **Pietro** deve attivare Web Analytics nel progetto Vercel e verificare il dominio in Google Search Console e Bing Webmaster Tools, poi inviare la sitemap. Verifica: tra 7 giorni `count_pageviews` restituisce numeri.

### Alto
- **Il sito prometteva funzioni che l'app non ha** (piano Start "1 casella email collegata", piano Pro "3 caselle e WhatsApp inoltrato", "Integrazione API", "Report mensile dei risparmi"). Prova: confronto `lib/site.ts` con `lib/app-config.ts` e il codice. Correzione: **fatta il 7/12** nel giro approfondito (elenchi dei piani allineati all'app). Restano da rivedere le frasi della sezione funzioni su "integrazione via API dove disponibile" e sui gestionali diversi da Easyfatt (il codice esporta CSV generico e XML Easyfatt).
- **Sottodominio `vercel.app` invece di un dominio proprio.** Un dominio di terzi condiviso indebolisce il marchio e la fiducia, e un cambio successivo richiede redirect. Correzione: comprare il dominio, collegarlo al progetto Vercel e impostare `NEXT_PUBLIC_SITE_URL`; i canonical si aggiornano da soli. Richiede Pietro.
- **Solo 3 guide**: poca autorità tematica per Google e per le AI. Correzione: una guida al mese su una domanda reale dei clienti (dalle chiamate e dalle demo), con fonti; niente pagine fatte in serie.

### Medio
- **Meta description della home troppo lunga** (176 caratteri, viene tagliata oltre ~155-160). Correzione: description dedicata più corta per la home, lasciando `site.description` per `llms.txt`.
- **Organizzazione senza `sameAs`, indirizzo e responsabile**: ragione sociale e P.IVA sono ancora segnaposto. Le AI fanno fatica a riconoscere un'entità senza riscontri esterni. Correzione: dopo i dati legali veri, aggiungerli a Organization e collegare i profili esterni.
- *Corretto il 7/12*: prezzi nei dati strutturati senza periodo né IVA (vedi sotto).
- *Corretto il 7/12*: titoli delle guide oltre 60 caratteri.

### Basso
- `lastmod` della sitemap uguale per tutte le pagine statiche (data della build). Correzione: date reali di modifica per home e demo.
- Nessun `Content-Signal` nel robots.txt (informativo per il metodo seo-agentic; non serve finché le scelte sui bot sono quelle attuali).
- La pagina `/demo` non ha un dato strutturato proprio (eredita solo Organization e WebSite). Correzione: `WebApplication` con `isAccessibleForFree` sulla demo.
- *Corretto il 7/12*: pagina 404 con meta robots doppi e canonical verso la home.

## Correzioni applicate il 7 dicembre 2026
1. **Dati strutturati dei prezzi corretti** (`lib/schema.ts`): ogni `Offer` ora ha una `UnitPriceSpecification` con IVA esclusa (`valueAddedTaxIncluded: false`), periodo mensile (`unitCode: MON`, `billingDuration: P1M`) dove il prezzo è al mese, e `minPrice` per i prezzi "Da …". Prima un prezzo "Da 590 €" o "una tantum" finiva nello schema come prezzo fisso mensile implicito, diverso dal testo visibile. Verifica: Rich Results Test o validator.schema.org sulla home; il JSON-LD deve contenere `priceSpecification` per ogni piano.
2. **Pagina 404 pulita** (`app/not-found.tsx`): prima aveva due meta robots in conflitto (`noindex` e `index, follow`) e il canonical ereditato verso la home. Ora `noindex, follow`, nessun canonical, titolo "Pagina non trovata". Verifica: aprire un URL inesistente e controllare che ogni meta robots contenga noindex.
3. **Titoli delle guide sotto i 60 caratteri** (`lib/guides.ts`, campo `seoTitle`): il tag `<title>` usa un titolo breve; il titolo lungo resta nell'H1 e in Open Graph. Verifica: nessun `<title>` di guida oltre 60 caratteri nell'HTML generato.

## Prossimi passi e cosa ricontrollare tra 30 giorni (6 gennaio 2027)
- Visite e pagine di ingresso da Vercel Web Analytics; query e impressioni da Search Console (se verificata).
- Rich Results Test sulla home: `SoftwareApplication` valido con le nuove offerte.
- Ricerca di controllo su ChatGPT, Claude e Perplexity con 3 domande dei clienti: il sito viene citato? (oggi non misurato).
