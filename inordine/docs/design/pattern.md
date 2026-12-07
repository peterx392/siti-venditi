# Inordine · Registro dei pattern dai siti di riferimento

Regola: **un tipo di elemento per sito, e ogni tipo preso da un solo sito**. Si riproduce il meccanismo (struttura, proporzioni, gerarchia, comportamento), riscritto da zero con i token di Inordine (carta calda, inchiostro, petrolio `--accent`, ambra `--warn`, codici in monospazio). Niente codice, testi, immagini, icone o marchi dei siti di riferimento.

Ricerca del 7 dicembre 2026: pagine lette con WebFetch. Dove un premio non è stato verificato sulla pagina del premio è scritto. Le schede di Awwwards non si sono aperte (blocco robots), quindi nessun premio Awwwards è dato per verificato.

## Tipi già assegnati

| Tipo di elemento | Sito | Stato |
|---|---|---|
| Onboarding (checklist di avvio) | Shopify · Setup guide | **implementato 2026-12-07** |
| Stati vuoti (con contenuto d'esempio) | IBM Carbon · Empty states | **implementato 2026-12-07** |
| Tabelle dati | GitHub Primer · DataTable | parziale 2026-12-07 (larghezze esplicite nella revisione, Unità 128 px in serata); Ordini e Catalogo da fare |
| Revisione riga per riga | UiPath · Compact Validation Station | **implementato 2026-12-07** (sera) |
| Moduli e campi | GOV.UK Design System · Question pages | da fare |
| Cruscotto / KPI | Stripe · Dashboard home | da fare |
| Navigazione | Linear · design refresh | da fare |
| Hero | Mercury · Command | da fare |
| Come funziona | Conexiom · Automated order entry | da fare |
| Tabella prezzi | Attio · Pricing | da fare |
| Tipografia dei titoli | Editorial New (Locomotive) | da fare |
| Chiamata all'azione finale | Tipalti | da fare |

Tipi ancora liberi: FAQ, footer, microinterazioni e movimento, layout delle immagini.

## Schede

### 1. Shopify · Setup guide → onboarding
- URL: https://shopify.dev/docs/api/app-home/patterns/compositions/setup-guide e https://shopify.dev/docs/apps/design/user-experience/onboarding
- Perché è un riferimento: pattern ufficiale dell'admin Shopify (verificato).
- Meccanismo: una sezione con titolo, comando per comprimerla, riga di stato testuale "x di n passi completati"; ogni passo è una riga con casella di spunta; la riga si apre e mostra descrizione, un'azione primaria e un aiuto secondario; solo il primo passo da fare è aperto; i passi si segnano da soli; massimo 5 passi.
- Perché funziona: riduce la scelta a "la prossima cosa da fare" e mostra il progresso senza chiedere dati inutili.
- Dove in Inordine: Panoramica → "Primi passi" (catalogo, primo ordine, conferma ed esportazione).
- **Implementato 2026-12-07**: `components/app/SetupGuide.tsx`, `app/(app)/app/page.tsx`, stili `.setup*` in `_core/app/app.css`. Adattamento: numeri di riga in monospazio (01, 02, 03) come su un modulo d'ordine, barra a segmenti in petrolio, stato "Fatto / Da fare" scritto oltre che con il colore. La guida sparisce quando i tre passi sono fatti.

### 2. IBM Carbon · Empty states → stati vuoti
- URL: https://carbondesignsystem.com/patterns/empty-states-pattern/
- Perché è un riferimento: design system ufficiale IBM (verificato).
- Meccanismo: tre tipi (primo uso, risultato di un'azione, errore); titolo positivo, una frase con la prossima azione, un'azione primaria e una secondaria; blocco allineato a sinistra; variante "starter content" con dati d'esempio; mai vicoli ciechi.
- Dove in Inordine: Nuovo ordine senza catalogo, Catalogo vuoto.
- **Implementato 2026-12-07**: `components/app/SampleCatalogButton.tsx`, `components/app/NewOrder.tsx`, `components/app/CatalogManager.tsx`, `app/api/app/catalogo/route.ts` (`esempio: true`, solo su catalogo vuoto), `app/(app)/app/nuovo/page.tsx` (`?esempio=1` precompila un ordine scritto come lo scrive un cliente). Prima "Nuovo ordine" senza catalogo era un vicolo cieco.

### 3. GitHub Primer · DataTable → tabelle dati
- URL: https://primer.style/product/components/data-table/guidelines
- Perché è un riferimento: design system ufficiale di GitHub (verificato).
- Meccanismo: numeri a destra con cifre tabulari; celle vuote lasciate vuote (niente "–"); andare a capo invece di troncare; un dato per colonna; larghezze di colonna esplicite; colonna azioni senza intestazione; su schermi stretti si tolgono le colonne secondarie; scheletro di caricamento con la stessa altezza di riga.
- Dove in Inordine: Revisione ordine, Ordini, Catalogo.
- Parziale 2026-12-07: larghezze esplicite (`colgroup`, `.tbl-fixed`) nella tabella di revisione, che prima usciva dal riquadro e tagliava la colonna Unità; il trattino "—" sotto un codice senza descrizione sostituito da un testo che spiega il caso. Da fare: Ordini e Catalogo.

### 4. UiPath · Compact Validation Station → revisione riga per riga
- URL: https://docs.uipath.com/activities/other/latest/document-understanding/compact-validation-station
- Perché è un riferimento: documentazione ufficiale di un prodotto di estrazione documentale (verificato).
- Meccanismo: campi a sinistra e documento a destra; selezionando un valore si evidenzia la sua origine nel documento; confidenza in fasce; "salta alla prossima cella da confermare" con scorciatoie; le regole bloccanti impediscono l'invio, le altre sono avvisi.
- Dove in Inordine: Revisione ordine (evidenziare nel testo originale la frase da cui viene la riga, comando "prossima riga da controllare").
- **Implementato 2026-12-07 (sera)**: `components/app/OrderReview.tsx`, stili `.review-*` e `.raw-mark` in `_core/app/app.css`. Adattamento: barra di controllo con "x di n righe a posto" e un segmento per riga (stesso linguaggio della barra dei Primi passi), "Prossima da controllare", "Va bene così" per riga, frase della riga attiva evidenziata in ambra nel testo originale, che sta in cima alla colonna destra e resta visibile scorrendo; a righe tutte a posto la barra diventa verde e porta "Conferma ordine". Niente scorciatoie da tastiera per ora (da valutare con utenti veri). Nota UX: `docs/ux/2026-12-07-revisione-riga-per-riga.md`.

### 5. GOV.UK Design System · Question pages → moduli e campi
- URL: https://design-system.service.gov.uk/patterns/question-pages
- Perché è un riferimento: standard ufficiale del governo britannico, basato su ricerca con gli utenti (verificato).
- Meccanismo: una domanda per pagina, l'etichetta è il titolo, "(facoltativo)" invece degli asterischi, aiuti di una frase, pulsante "Continua" a sinistra.
- Dove in Inordine: Impostazioni (collegamento della casella, formato di export).

### 6. Stripe · Dashboard home → cruscotto / KPI
- URL: https://support.stripe.com/questions/dashboard-home-page-charts-for-business-insights
- Perché è un riferimento: documentazione ufficiale Stripe (verificato).
- Meccanismo: periodo, unità di tempo e periodo di confronto in fila; widget riordinabili; dichiarazione esplicita che i grafici sono stime.
- Dove in Inordine: Panoramica (confronto con il mese precedente, "stima" dichiarata sulle ore recuperate).

### 7. Linear · design refresh → navigazione
- URL: https://linear.app/now/behind-the-latest-design-refresh.md
- Perché è un riferimento: articolo del prodotto stesso; premi non verificati.
- Meccanismo: barra laterale attenuata perché domini il contenuto, meno icone e più piccole, divisori meno contrastati, grigi caldi.
- Dove in Inordine: menu laterale dell'app.

### 8. Mercury · Command → hero
- URL: https://mercury.com/command
- Perché è un riferimento: indicato come "Awwwards Nominee" in un risultato di ricerca, **non verificato** sulla pagina del premio.
- Meccanismo: titolo con un verbo, sottotitolo di una riga, un'azione; subito dopo una dichiarazione di controllo ("rivedi e approva ogni azione", "riconducibile alla fonte").
- Dove in Inordine: hero del sito di vendita.

### 9. Conexiom · Automated order entry → come funziona
- URL: https://conexiom.com/automated-order-entry-software
- Perché è un riferimento: concorrente diretto (automazione degli ordini per distributori).
- Meccanismo: passi in sequenza con titolo, una riga e un'immagine ciascuno. Anti-modello da non seguire: nessun passo di revisione umana e promessa di accuratezza totale.
- Dove in Inordine: sezione "Dall'email al gestionale" del sito, con il visto umano come passo visibile.

### 10. Attio · Pricing → tabella prezzi
- URL: https://attio.com/pricing.md
- Perché è un riferimento: pagina prezzi molto analizzata nel settore; premi non verificati.
- Meccanismo: riga "Per chi è" per piano, prezzo mensile e annuale affiancati, elenco "Include" che si somma al piano precedente, confronto completo diviso in gruppi.
- Dove in Inordine: sezione prezzi del sito (utile quando ci sarà il piano annuale).

### 11. Editorial New → tipografia dei titoli
- URL: https://www.cssdesignawards.com/sites/editorial-new/36144 e https://editorialnew.com
- Premio verificato: CSS Design Awards, Website of the Day, 29/11/2019 (studio Locomotive).
- Meccanismo: serif variabile, pesi leggeri per i testi lunghi e pesi pesanti per le affermazioni brevi.
- Dove in Inordine: titoli del sito, accanto al monospazio dei codici (solo font con licenza libera).

### 12. Tipalti → chiamata all'azione finale
- URL: https://tipalti.com
- Perché è un riferimento: secondo lo studio Clay, CSSDA Special Kudos e Awwwards Nominee; **non verificato** sulle pagine dei premi.
- Meccanismo: banda finale con una domanda e un solo pulsante, seguita da un modulo che chiede anche quale gestionale si usa, con una frase sulla tutela dei dati.
- Dove in Inordine: chiusura del sito ("Quale gestionale usate?").
