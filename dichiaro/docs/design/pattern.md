# Dichiaro · Registro dei pattern dai siti di riferimento

Regola: **un tipo di elemento per sito, e ogni tipo preso da un solo sito**. Si riproduce il meccanismo (struttura, proporzioni, gerarchia, comportamento), riscritto da zero con i token di Dichiaro (carta calda `--bg`, inchiostro `--fg`, kraft `--accent`, titoli Fraunces, testo Geist, riferimenti normativi in monospazio). Niente codice, testi, immagini, icone, font o marchi dei siti di riferimento, nemmeno in Figma.

Ricerca del 7 dicembre 2026: pagine lette con WebFetch. L'unico premio verificato sulla pagina del premio è quello di Highnote (CSS Design Awards). Awwwards, Godly e Land-book non si sono aperti in lettura automatica: nessun premio di quelle fonti è dato per verificato. Gli altri riferimenti sono design system ufficiali o documentazione ufficiale di SaaS noti.

## Tipi già assegnati

| Tipo di elemento | Sito | Stato |
|---|---|---|
| Onboarding (setup assistant) | Salesforce Lightning Design System | **implementato 2026-12-07** |
| Checklist / stato di avanzamento | GOV.UK Design System · Task list | **implementato 2026-12-07** |
| Cruscotto / KPI | Drata · Dashboard | da fare |
| Stati vuoti | Atlassian Design System · Empty state | da fare |
| Tabelle dati | Shopify Polaris · Index | da fare |
| Dettaglio di un record | Linear · Project details | da fare |
| Caricamento file | IBM Carbon · File uploader | da fare |
| Richieste e solleciti | Ramp · Receipt reminders | da fare |
| Link pubblico di sola lettura | Vanta · Trust Center | da fare |
| Navigazione | Stripe · Dashboard basics | da fare |
| Hero | Highnote (CSSDA Special Kudos, 19/08/2026) | da fare |
| Tabella prezzi | Notion · Pricing | da fare |

Tipi ancora liberi: FAQ, come funziona, moduli e campi, tipografia dei titoli, footer, chiamata all'azione finale, microinterazioni e movimento, layout delle immagini.

## Schede

### 1. Salesforce Lightning Design System → onboarding
- URL: https://spring-21.lightningdesignsystem.com/guidelines/user-engagement/onboarding (guida archiviata; la pagina attuale non mostra il contenuto)
- Meccanismo: strumento diverso per ogni momento (primo accesso, configurazione, dopo un rilascio); il "setup assistant" è una card fissa nel contesto con un elenco di passi e un indicatore di avanzamento; sequenza benvenuto → valore → primi passi; visite guidate su **dati d'esempio**, non sul vuoto; finito il primo uso, il contenuto resta raggiungibile.
- Perché funziona: il nuovo utente ha sempre un prossimo passo visibile e una misura di quanto manca.
- Dove in Dichiaro: Panoramica al primo accesso.
- **Implementato 2026-12-07**: `components/app/SetupGuide.tsx` (componente comune già usato in Inordine), `app/(app)/app/page.tsx` (3 passi, 4 con il piano Pro: prima scheda, ruolo, richiesta al fornitore, link al cliente; si segnano da soli dai dati e la guida sparisce a lavoro finito), `lib/esempio.ts` e `app/(app)/app/analizza/page.tsx` (`?esempio=1`: scheda tecnica d'esempio dichiarata come inventata). Adattamento: numeri di passo in monospazio come i riferimenti normativi, barra a segmenti kraft, stato scritto ("Fatto / Da fare") oltre al colore.

### 2. GOV.UK Design System → checklist e stato di avanzamento
- URL: https://design-system.service.gov.uk/components/task-list/ e https://design-system.service.gov.uk/patterns/complete-multiple-tasks/
- Meccanismo: una riga per attività con nome breve a sinistra e stato a destra; ciò che è completato è testo semplice senza etichetta; ciò che va fatto ha un'etichetta colorata; "non ancora possibile" in grigio e non attivo; rosso solo per gli errori; pochi stati, aggettivi brevi.
- Perché funziona: separa ciò che resta da fare da ciò che è fatto; il colore attira l'occhio solo dove serve un'azione.
- Dove in Dichiaro: Fascicolo → Checklist PPWR.
- **Implementato 2026-12-07**: `components/app/Fascicolo.tsx`, stili `.task-*` e `.role-ask` in `app/theme.css`. Righe separate da filetti invece che schede; "Da chiedere" in kraft, "Da verificare" in ambra, "Presente" in testo semplice, "Non serve" grigio; conteggio "x di n voci a posto · n da chiedere · n da verificare" sotto il titolo (aggiunta nostra, GOV.UK non lo prevede). Aggiunta nostra anche la domanda sul marchio in cima alla checklist quando il ruolo è "Da capire".

### 3. Drata → cruscotto e KPI
- URL: https://help.drata.com/en/articles/13259515-dashboard-overview-new-experience
- Meccanismo: in cima una card per area con % di prontezza, **numero di controlli rimanenti** e barra; ogni KPI apre la lista già filtrata; conteggi divisi per stato; lista di attività in arrivo e scadute; lo scaduto viene prima.
- Dove in Dichiaro: Panoramica dopo i primi passi (card per obbligo PPWR con "n documenti mancanti" e link ad Articoli filtrato; "Richieste da sollecitare"). Nota: Drata nasconde le aree allo 0%, in Dichiaro vanno mostrate perché sono la priorità.

### 4. Atlassian Design System → stati vuoti
- URL: https://atlassian.design/foundations/content/designing-messages/empty-state
- Meccanismo: tre casi (vuoto dopo un'azione, vuoto a tutto schermo, "blank slate"); titolo breve, 1-2 frasi che dicono perché è vuoto e il passo successivo; pulsante che inizia con un verbo; si celebra il traguardo ("tutto in ordine"); mai vicoli ciechi.
- Dove in Dichiaro: Articoli senza dati, Fornitori e richieste senza dati, filtri senza risultati, fascicolo completo.

### 5. Shopify Polaris → tabelle dati
- URL: https://shopify.dev/docs/api/app-home/patterns/templates/index
- Meccanismo: titolo con azione principale e azioni secondarie Importa/Esporta; vuoto oppure tabella, mai insieme; prima colonna con nome e link al dettaglio; numeri a destra; date relative; stato come badge; azioni di riga solo al passaggio o alla selezione; azioni di massa dalla selezione.
- Dove in Dichiaro: Articoli (colonne % a destra, mancanti, aggiornato, azione di massa "Chiedi ai fornitori").

### 6. Linear → dettaglio di un record
- URL: https://linear.app/docs/project-details
- Meccanismo: contenuto al centro, pannello laterale delle proprietà modificabili con un clic; avanzamento con data prevista; sezione risorse con link e documenti.
- Dove in Dichiaro: Fascicolo (colonna destra: proprietà dell'articolo, fornitore, avanzamento, allegati).

### 7. IBM Carbon → caricamento file
- URL: https://carbondesignsystem.com/components/file-uploader/usage/
- Meccanismo: area di trascinamento con link per scegliere il file; ogni file ha il suo stato (in caricamento, riuscito, errore) e un errore che dice come risolvere; testo d'aiuto con formati e dimensioni; bordo che cambia durante il trascinamento.
- Dove in Dichiaro: Analizza una scheda (stato "Lettura in corso" / "Letto" / errore per file).

### 8. Ramp → richieste e solleciti
- URL: https://ramp.com/answers/receipt-compliance/send-automated-reminders-when-receipts-are-overdue
- Meccanismo: scadenza impostata una volta; il promemoria parte quando è superata; link diretto per caricare il documento senza login; escalation al responsabile; stato visibile su ogni voce (inviato, sollecitato, scalato) e filtro "in ritardo".
- Dove in Dichiaro: Fornitori e richieste (regola "sollecita dopo n giorni", stati, filtro "in ritardo"). Nota: l'invio resta manuale da parte dell'utente finché non c'è un servizio email approvato.

### 9. Vanta Trust Center → link pubblico di sola lettura
- URL: https://help.vanta.com/en/articles/11345469-vanta-trust-center
- Meccanismo: intestazione con il titolare e il contatto; stato per controllo con spunte; documenti raggruppati, pubblici o "su richiesta"; data di aggiornamento; chi pubblica vede visite e download.
- Dove in Dichiaro: pagina pubblica `/f/[codice]` e scheda "Link per i clienti" nel fascicolo.

### 10. Stripe Dashboard → navigazione
- URL: https://docs.stripe.com/dashboard/basics
- Meccanismo: barra laterale a blocchi (primari, scorciatoie con fissati e recenti, strumenti, altro); impostazioni separate per livello; ricerca globale.
- Dove in Dichiaro: barra laterale dell'app (Panoramica, Articoli, Fornitori; "Strumenti": Analizza; "Fascicoli recenti").

### 11. Highnote → hero
- URL: https://highnote.com/ e https://www.cssdesignawards.com/sites/highnote/49971/ (Special Kudos, 19 agosto 2026, verificato)
- Meccanismo: riga sopra il titolo con le aree del prodotto; titolo breve su una riga e una sola frase sotto; due pulsanti che tornano identici nella chiamata finale; card delle aree con titolo, una riga e freccia.
- Dove in Dichiaro: home del sito di vendita (senza fascia loghi finché non ci sono clienti veri).

### 12. Notion → tabella prezzi
- URL: https://www.notion.com/pricing
- Meccanismo: piani in ordine crescente con quello consigliato evidenziato; selettore mensile/annuale con risparmio; ogni card elenca solo le differenze ("Tutto di X, più…"); sotto, tabella comparativa raggruppata; FAQ su fatturazione e cambio piano.
- Dove in Dichiaro: sezione prezzi del sito.
