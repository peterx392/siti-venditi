# Citato · Stato SEO e GEO

Aggiornato il 7 dicembre 2026 (3° giro) · sito: https://citato.vercel.app · metodo: plugin claude-seo v2.7.1 (commit f317970), sotto-skill seo-technical, seo-schema, seo-sitemap, seo-content, seo-geo, seo-agentic, seo-page, seo-local. Gli script del plugin non sono stati usati (la rete di questo ambiente non raggiunge i siti): controlli fatti sul codice, sull'HTML generato in locale e sulla home pubblicata letta con WebFetch.

## Cosa è già in ordine (verificato sull'HTML generato e sul codice)
- Pagine pubbliche generate in statico (SSG), contenuto presente senza JavaScript, un solo H1 per pagina, canonical per ogni pagina.
- `robots.txt` aperto a motori di ricerca e crawler AI (OAI-SearchBot, Claude-SearchBot, PerplexityBot, GPTBot, ClaudeBot, Google-Extended…), con `/api/`, `/app`, `/accedi`, `/abbonati` esclusi; sitemap dichiarata.
- `llms.txt` con pagine, prezzi, guide e FAQ; JSON-LD Organization, WebSite, SoftwareApplication, FAQPage (nessun rich result Google per FAQ dal 2026, utile per le AI), Article e BreadcrumbList sulle guide, con citazioni delle fonti.
- Nessuna recensione o valutazione inventata nei dati strutturati.
- Da oggi Vercel Web Analytics nel codice (si attiva dal pannello Vercel, vedi sotto).

## Problemi

### Critico
- **Nessun dato di traffico.** Web Analytics non era attivo (l'API di Vercel risponde "Web Analytics not found") e Search Console non risulta verificata (nessun meta di verifica nel codice). Senza dati non si sa quali pagine portano visite e demo. Correzione: componente Analytics aggiunto nel codice il 7/12; **Pietro** deve attivare Web Analytics nel progetto Vercel e verificare il sito in Google Search Console e Bing Webmaster Tools, poi inviare la sitemap. Su un sottodominio `vercel.app` la verifica DNS non è possibile: dal 7/12 (2° giro) basta scegliere "Prefisso URL → Tag HTML" e incollare il codice nella variabile Vercel `GOOGLE_SITE_VERIFICATION` (Bing: `BING_SITE_VERIFICATION`), poi ripubblicare. Verifica: tra 7 giorni `count_pageviews` restituisce numeri.

### Alto
- **Il sito che vende la visibilità nelle AI deve essere l'esempio migliore**: oggi non ha profili esterni collegati (`sameAs`), né menzioni su piattaforme che le AI citano spesso (LinkedIn, YouTube, Reddit, recensioni). Prova: `organizationSchema` senza `sameAs`; metodo seo-geo (le menzioni del marchio pesano più dei backlink). Correzione: creare pagina LinkedIn e scheda su almeno una directory di settore, poi aggiungere gli URL in `sameAs`. Richiede Pietro.
- **Sottodominio `vercel.app` invece di un dominio proprio.** Un dominio di terzi condiviso indebolisce il marchio e la fiducia, e un cambio successivo richiede redirect. Correzione: comprare il dominio, collegarlo al progetto Vercel e impostare `NEXT_PUBLIC_SITE_URL`; i canonical si aggiornano da soli. Richiede Pietro.
- **Solo 3 guide**: poca autorità tematica per Google e per le AI. Correzione: una guida al mese su una domanda reale dei clienti (dalle chiamate e dalle demo), con fonti; niente pagine fatte in serie.

### Medio
- *Corretto il 7/12 (2° giro)*: meta description della home troppo lunga (218 caratteri): ora un testo dedicato sotto i 160 caratteri (`site.metaDescription`), `site.description` resta per `llms.txt` e i dati strutturati.
- **Organizzazione senza `sameAs`, indirizzo e responsabile**: ragione sociale e P.IVA sono ancora segnaposto. Le AI fanno fatica a riconoscere un'entità senza riscontri esterni. Correzione: dopo i dati legali veri, aggiungerli a Organization e collegare i profili esterni.
- **SEO locale (metodo seo-local)**: Citato vende ad attività locali, ma il sito non ha pagine che rispondano a domande locali tipiche ("come far comparire il mio ristorante/studio su ChatGPT") per settore. Correzione: guide per 2-3 settori con esempi reali di controlli, solo quando ci saranno dati veri (niente pagine città/settore fatte in serie).
- *Corretto il 7/12*: prezzi nei dati strutturati senza periodo né IVA (vedi sotto).
- *Corretto il 7/12*: titoli delle guide oltre 60 caratteri.

### Basso
- *Corretto il 7/12 (3° giro)*: `lastmod` della sitemap uguale per tutte le pagine statiche (data della build).
- Nessun `Content-Signal` nel robots.txt (informativo per il metodo seo-agentic; non serve finché le scelte sui bot sono quelle attuali).
- La pagina `/demo` ha poco testo (283 parole); va bene per uno strumento, ma una breve spiegazione di cosa misura l'audit aiuterebbe le AI a citarlo.
- *Corretto il 7/12*: pagina 404 con meta robots doppi e canonical verso la home.

## Correzioni applicate il 7 dicembre 2026
1. **Dati strutturati dei prezzi corretti** (`lib/schema.ts`): ogni `Offer` ora ha una `UnitPriceSpecification` con IVA esclusa (`valueAddedTaxIncluded: false`), periodo mensile (`unitCode: MON`, `billingDuration: P1M`) dove il prezzo è al mese, e `minPrice` per i prezzi "Da …". Prima un prezzo "Da 590 €" o "una tantum" finiva nello schema come prezzo fisso mensile implicito, diverso dal testo visibile. Verifica: Rich Results Test o validator.schema.org sulla home; il JSON-LD deve contenere `priceSpecification` per ogni piano.
2. **Pagina 404 pulita** (`app/not-found.tsx`): prima aveva due meta robots in conflitto (`noindex` e `index, follow`) e il canonical ereditato verso la home. Ora `noindex, follow`, nessun canonical, titolo "Pagina non trovata". Verifica: aprire un URL inesistente e controllare che ogni meta robots contenga noindex.
3. **Titoli delle guide sotto i 60 caratteri** (`lib/guides.ts`, campo `seoTitle`): il tag `<title>` usa un titolo breve; il titolo lungo resta nell'H1 e in Open Graph. Verifica: nessun `<title>` di guida oltre 60 caratteri nell'HTML generato.

## Correzioni applicate il 7 dicembre 2026 (2° giro)
1. **Meta description della home sotto i 160 caratteri** (`metaDescription`, 151 caratteri; prima 218), senza promesse di posizione.
2. **Verifica di Search Console e Bing pronta** (`metadata.verification` da `GOOGLE_SITE_VERIFICATION` e `BING_SITE_VERIFICATION`; sul sottodominio `vercel.app` la verifica DNS non è possibile).
3. **Dato strutturato dell'audit gratuito** (`lib/schema.ts` → `demoSchema`, `app/(sito)/demo/page.tsx`): `WebApplication` con `isAccessibleForFree: true` e offerta a 0 €. Un sito che vende visibilità nelle AI deve descrivere in modo leggibile anche il proprio strumento gratuito. Verifica: validator.schema.org su `/demo`.

## Correzioni applicate il 7 dicembre 2026 (3° giro, dopo il nuovo design "Rassegna")
1. **Date reali nella sitemap** (`app/sitemap.ts`): home e pagine statiche con la data dell'ultima modifica vera, `/guide` con la data della guida più recente; prima tutte avevano la data della build, un segnale che i motori imparano a ignorare. Verifica: `/sitemap.xml` mostra date diverse per home, contatti e termini.
2. **Testi allineati a cosa fa il prodotto** (home e FAQ in `lib/site.ts`, che alimenta anche FAQPage e `llms.txt`): "ripetiamo le domande" diventa "ripetiamo le stesse domande ogni mese", perché il controllo non ripete la domanda nello stesso giro. Per un sito che vende fiducia nelle risposte delle AI, una frase non vera citata da un assistente è un danno. Verifica: nessuna "3 ripetizioni" nei pannelli di "Come funziona".
3. **Colori dell'immagine Open Graph e della barra del browser** allineati al nuovo design (`lib/brand.ts`): l'anteprima condivisa e le schede del browser mostrano carta, inchiostro e rosso, non più il vecchio tema scuro e ambra.

Controllato sul nuovo design (HTML generato in locale): un solo H1 leggibile come testo continuo ("I tuoi clienti chiedono all'AI. Fai in modo che risponda con il tuo nome."), JSON-LD Organization/WebSite/SoftwareApplication/FAQPage presenti, canonical presente, contenuto visibile senza JavaScript (le animazioni nascondono l'hero solo se il JS è attivo e un'animazione di sicurezza lo mostra comunque dopo 2,5 s), domande che scorrono marcate `aria-hidden` con l'elenco equivalente per i lettori di schermo.

## Prossimi passi e cosa ricontrollare tra 30 giorni (6 gennaio 2027)
- Visite e pagine di ingresso da Vercel Web Analytics; query e impressioni da Search Console (se verificata).
- Rich Results Test sulla home: `SoftwareApplication` valido con le nuove offerte.
- Ricerca di controllo su ChatGPT, Claude e Perplexity con 3 domande dei clienti: il sito viene citato? (oggi non misurato).

## Correzioni applicate il 7 dicembre 2026 (4° giro, sera)
1. **Meta description sotto i 160 caratteri** su `/demo` (187 → 138, campo `site.demo.metaDescription`; l'introduzione visibile resta uguale) e sulla guida ai bot AI (171 → 153). Nessuna promessa di posizione nei testi. Verifica: `<meta name="description">` delle due pagine.

Controllato in locale su tutte le pagine della sitemap: un H1 per pagina, canonical presenti, JSON-LD WebApplication sulla demo, 404 vera sugli indirizzi inesistenti.
