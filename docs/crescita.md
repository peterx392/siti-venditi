# Crescita verso 100.000 € di MRR

Aggiornato l'8 dicembre 2026 (giro "funzioni al top e identità per prodotto", 00:30 ora italiana; i numeri dell'imbuto sono quelli del 7/12 alle 18:10 UTC). Prezzi IVA esclusa. "Misurato" = dato letto con la fonte indicata; "ipotesi" = stima nostra, da sostituire appena c'è un dato.

## Dove siamo
**MRR misurato: 0 €** (Supabase `accounts`: 0 account, 0 abbonamenti al 7/12/2026; Stripe non ancora collegato). Distanza dall'obiettivo: **100.000 €**.

Prerequisiti mancanti per vendere (aggiornato l'8/12/2026): `ANTHROPIC_API_KEY` e `SUPABASE_SERVICE_ROLE_KEY` risultano già inserite nei tre progetti Vercel (conferma di Pietro, 8/12). Mancano ancora Stripe (chiavi e webhook), Vercel Web Analytics attivo, `CRON_SECRET` in Citato, SMTP e codice `{{ .Token }}` nell'email di accesso di Supabase: finché manca Stripe nessun visitatore può diventare abbonato.

## Scomposizione dell'obiettivo

| Prodotto | Quota MRR | Ricavo medio per cliente | Clienti necessari | Mercato raggiungibile | Quota di mercato richiesta |
|---|---:|---:|---:|---|---|
| Inordine | 45.000 € | 231 € (ipotesi: 55% Start 149, 40% Pro 299, 5% Su misura 590) | 195 | SAM ≈ 5.100 distributori (business plan, da dati Registro Imprese luglio 2026 × 35% ipotesi) | 3,8% |
| Dichiaro | 30.000 € | 229 € (ipotesi: 60% Distributore 149, 40% Distributore Pro 349; il Check PPWR da 290 € è una tantum e non entra nell'MRR) | 131 | SAM ≈ 3.183 distributori (business plan: 13.661 imprese della filiera packaging × 23,3% distribuzione, Osservatori di Filiera febbraio 2026; da verificare sul Registro Imprese) | 4,1% |
| Citato | 25.000 € | 63,50 € (ipotesi del business plan del 7/12: 55% Locale 29, 35% Brand 79, 10% B2B Pro 199; prima qui 83 € con mix 40/40/20) | 394 | SAM ≈ 692.000 imprese (business plan: 4,62 milioni di imprese attive Istat 2023 × 30% con presenza online × 50% settori dove si chiedono consigli, entrambe ipotesi) | 0,06% |
| **Totale** | **100.000 €** | | **720** | | |

Lettura: Inordine ha il ricavo per cliente più alto e un mercato misurabile, ma ogni cliente richiede vendita diretta. Citato richiede il doppio dei clienti a un prezzo basso: funziona solo con un'acquisizione quasi automatica (sito, AI, partner agenzie). Dichiaro ha una scadenza normativa che crea urgenza (obblighi PPWR dal 12 agosto 2026), ma per un distributore senza marchio proprio l'obbligo di legge è leggero (lo schema di decreto del 3/12/2026 esclude i distributori dall'EPR): il bisogno va misurato con le interviste. Nel suo business plan Dichiaro arriva a ~33.600 € di MRR a fine 2029 (ipotesi). Nel suo business plan (7/12) Citato arriva a ~19.300 € di MRR a fine 2029 (304 clienti, ipotesi). Nel modello del business plan Inordine arriva a ~52.000 € di MRR a fine 2029: l'obiettivo complessivo non è raggiungibile prima del 2029 con la sola vendita del fondatore (ipotesi).

## Imbuto per prodotto (7 dicembre 2026, ricontrollato alle 18:10 UTC: nessun dato nuovo)

| Passaggio | Inordine | Dichiaro | Citato | Fonte |
|---|---|---|---|---|
| Visite (mese) | non misurato | non misurato | non misurato | Vercel Web Analytics non attivo (API: "Web Analytics not found") |
| Demo provate | 0-1 | 0 | 0 | misurato: Supabase `demo_runs`, 3 righe: 2 prove tecniche (01:14-01:16 UTC) e 1 demo Inordine alle 09:17 UTC da un altro indirizzo, con il testo d'esempio precompilato: probabilmente una prova, non attribuibile |
| Contatti diretti (email inviate / risposte) | 5 / 0 | 11 / 0 (10 aziende) | 5 / 0 | misurato: foglio "Pipeline vendite" e Gmail inviata, 7/12; Imballaggi 360 ha ricevuto due email diverse (E2 e quella con orari) |
| Contatti | 0 | 0 | 0 | misurato: Supabase `leads` (1 riga di prova con test@example.com su Citato, esclusa) |
| Chiamate | 0 | 0 | 0 | misurato: foglio "Pipeline vendite", scheda Pipeline vuota; scheda "Da approvare": 6 bozze Dichiaro (E2) |
| Abbonati | 0 | 0 | 0 | misurato: Supabase `accounts` |
| Abbonati dopo 3 mesi | n.d. | n.d. | n.d. | — |

Tassi di lavoro (ipotesi, uguali per i tre finché non ci sono dati): visita → demo 8%, demo → contatto 25%, contatto → chiamata 60%, chiamata → abbonato 30%, abbonato attivo dopo 3 mesi 91% (abbandono 3% al mese).

## Leva più debole
**Misura (e, subito dopo, la possibilità stessa di pagare).** Al 7/12 alle 07:00 UTC l'API di Vercel risponde ancora "Web Analytics not found": E1 resta bloccato finché Web Analytics non viene attivato. Con traffico quasi nullo su siti appena pubblicati, la leva subito dopo è il **canale**: senza contatti diretti l'imbuto non parte. Non sappiamo quante persone visitano i siti, quindi non sappiamo se il problema è il traffico, la demo o la chiusura. Le leve successive dipendono da Pietro: attivare Stripe e la chiave AI (senza, l'imbuto finisce prima dell'abbonamento) e avviare i primi contatti diretti.

## Esperimenti in corso
**E6 · Inordine, demo → richiesta di pilota** (avviato il 7/12/2026 sera; in misura fino al 21/12/2026 e comunque fino ad almeno 30 demo riuscite)
- Leva: passaggio demo → contatto. Perché ora: misura (E1) e canale (E2-E4) sono già in esperimento e dipendono da Pietro; con i contatti diretti E3 che portano proprio alla demo di Inordine, il passaggio successivo deve essere pronto. Prima il risultato della demo finiva con un link a un'altra pagina (`/contatti`), dove il modulo chiede di nuovo tutto e l'argomento va scelto da un menu.
- Ipotesi: se la richiesta di pilota ("listino + 10 ordini veri, letti e abbinati, controllati con te in una chiamata") compare subito sotto il risultato, almeno 1 demo riuscita su 10 diventa una richiesta.
- Cambiamento: modulo breve sotto il risultato della demo (`components/product/Demo.tsx`), argomento fisso "Pilota dalla demo: 10 ordini veri", il pulsante "Provalo con il mio catalogo" porta al modulo invece che a `/contatti`.
- Metrica: richieste in Supabase `leads` con `product = 'inordine'`, `page = '/demo'` e quell'argomento, divise per le demo riuscite in `demo_runs` (inordine) nello stesso periodo; evento `contatto_inviato` con pagina `/demo` (Vercel, se attivo). Successo: ≥10%; fallimento: <3% con almeno 30 demo → cambiare offerta (per esempio pilota senza chiamata).
- Conflitti: non tocca prezzi; la pagina `/demo` è la destinazione dei link E3 (bozze non ancora inviate): se E3 parte, le richieste da `utm_campaign=e3` si leggono a parte. Serve che la demo funzioni in produzione (`ANTHROPIC_API_KEY` nel progetto Vercel inordine) e che Pietro gestisca i piloti richiesti.

**E1 · Misura su tutti e tre i siti** (avviato il 7/12/2026, in misura fino al 21/12/2026)
- Ipotesi: con il conteggio delle visite e due eventi chiave sapremo entro 2 settimane qual è il passaggio più debole dell'imbuto per ciascun prodotto.
- Cambiamento: `@vercel/analytics` 2.0.1 nei tre siti (cookieless, solo sul deploy Vercel), eventi `demo_completata` (demo riuscita) e `contatto_inviato` (modulo contatti), privacy aggiornata. Demo, contatti e account restano anche in Supabase.
- Metrica: visite per prodotto e tasso visita → demo calcolabile dal 21/12. Successo = numeri disponibili per tutti e tre i siti; fallimento = API ancora "not found" (Web Analytics non attivato).
- Nota: gli eventi personalizzati di Vercel richiedono un piano a pagamento; se il piano non li include, demo e contatti si leggono comunque da Supabase.
- Esteso l'8/12/2026 all'app (stesso esperimento, nessuna pagina di E2-E6 toccata): `accesso` (codice verificato), `piano_scelto` (clic su un piano in `/abbonati`, con il piano), `abbonamento_attivo` (ritorno da Stripe su `/app?benvenuto=1`), `primo_valore` (Inordine: primo ordine confermato; Dichiaro: primo fascicolo; Citato: primo controllo completato) e `resoconto_aperto`. Codice in `components/app/Track.tsx` (comune, `_core`). Gli eventi "una volta" usano una chiave nel browser: sono un'approssimazione per persona, il dato esatto resta in Supabase.
- Lettura dell'attivazione da Supabase anche senza Vercel (giorni tra abbonamento e primo valore): Inordine `min(io_orders.confirmed_at) - accounts.created_at`; Dichiaro `min(dc_articles.created_at) - accounts.created_at`; Citato `min(ct_runs.created_at where status = 'fatto') - accounts.created_at`, per gli account con `status = 'active'`.

**E2 · Dichiaro, contatti uno a uno approvati** (6 email inviate il 7/12/2026 su richiesta di Pietro; in misura fino al 21/12/2026)
- Ipotesi: un'email breve e specifica (un fatto letto sul sito del distributore + prova gratuita su 10 schede) ottiene almeno 1 risposta su 6 e 1 chiamata fissata entro 2 settimane dall'invio.
- Cambiamento: 6 distributori di imballaggi scelti perché personalizzano articoli con il logo del cliente o hanno cataloghi grandi (Propac, Imballaggi 360, Imballaggi e Confezioni, B.P. Pack, Moliterno, Levratti); bozze in Gmail (non inviate) e righe nella scheda "Da approvare" del foglio "Pipeline vendite"; link alla demo con `utm_campaign=e2`.
- Metrica: risposte, chiamate fissate, prove su 10 schede (foglio Pipeline); visite con `utm_campaign=e2` (Vercel, se attivo). Successo: ≥1 chiamata; fallimento: 0 risposte su 6 → cambiare messaggio o segmento (piccoli fabbricanti).
- Inviate il 7/12/2026 dopo la conferma di Pietro; `ANTHROPIC_API_KEY` risulta impostata nel progetto Vercel dichiaro (produzione). Chi risponde "no" va segnato "Non ricontattare" nella scheda Pipeline. Un solo sollecito, non prima del 14/12. Pagina o prezzo non toccati: nessun conflitto con E1.

**E3 · Inordine e E4 · Citato, contatti uno a uno** (bozze preparate il 7/12/2026 su richiesta di Pietro; la misura parte dall'invio e dura 2 settimane)
- Ipotesi: come E2, almeno 1 risposta su 6 e 1 chiamata (Inordine) o 1 audit fatto dal link (Citato) entro 2 settimane dall'invio.
- E3 Inordine: 6 distributori B2B non di imballaggi (Viglietta Guido, Utensileria Modenese, ETV Morello, Vitale Sud, F.I.M. Bari, Hygien Tech), offerta "10 ordini veri letti e abbinati ai vostri codici", link `utm_campaign=e3`.
- E4 Citato: 6 attività della provincia di Bergamo con sito curato (studio dentistico, fisioterapia, agriturismo, scuola di inglese, traduzioni B2B, ristorante), audit gratuito con `utm_campaign=e4`; il testo dice che il controllo gratuito usa Claude con ricerca web (gli altri assistenti richiedono chiavi non ancora attive) e che non promettiamo posizioni.
- Metrica: risposte e chiamate nella scheda Pipeline; demo con `utm_campaign` (Vercel, se attivo) e righe in Supabase `demo_runs` nei giorni dopo l'invio.
- Stato: 12 bozze in Gmail e nella scheda "Da approvare", in attesa del via di Pietro.

**Contatti con orari proposti** (7/12/2026, fuori dagli esperimenti registrati: risultano inviati in Gmail e nella scheda Pipeline)
- 15 email: 5 Inordine (Fresco Service, U.D. Distribuzione, Nikos International, F.M.I. Franceschi, Elettroingross 94), 5 Dichiaro (Imballaggi 360, Cartotecnica Paciocco Vita, Rotografica Vicentina, Gedipack, Mister Shopper), 5 Citato (Trattoria La Marianna, Vino al Vino, Studio Dentistico Tognetti, Di Molfetta Frantoiani, 3Dbit), con due orari di chiamata proposti tra l'11 e il 16/12.
- Si misurano come E2: risposte e chiamate fissate entro il 21/12/2026. Imballaggi 360 ha ricevuto due email: un solo sollecito in tutto, non due.

**E5 · Citato, attivazione: piano d'azione mai vuoto e Panoramica leggibile** (avviato il 7/12/2026; la misura parte con i primi abbonati e dura almeno 2 settimane dal quinto abbonato)
- Leva: attivazione. Perché ora: le leve misura e canale dipendono da Pietro (Web Analytics, Stripe, risposte alle email) e sono già in esperimento (E1-E4); sull'attivazione di Citato non c'era nessun esperimento in corso e la simulazione mostrava un piano d'azione vuoto dopo il primo controllo quando l'analisi AI non risponde.
- Ipotesi: se ogni primo controllo produce almeno 3 azioni concrete e la Panoramica dice in una frase com'è andata, almeno 6 abbonati su 10 segnano un'azione come fatta entro 14 giorni dal primo controllo.
- Cambiamento: azioni di riserva ricavate dai fatti misurati (fonti consultate, sito mai citato, controlli tecnici falliti) in `lib/monitor.ts`; Panoramica con punteggio dominante, frase di sintesi, esito per assistente, andamento solo con 2+ controlli; stessa identità del sito.
- Metrica: per abbonato, numero di azioni create dal primo controllo e tempo tra primo controllo e prima azione "fatta" (Supabase `ct_runs`, `ct_actions.done`). Successo: ≥60% con un'azione fatta entro 14 giorni; fallimento: <30% → rivedere il contenuto delle azioni.
- Nessun conflitto: non tocca prezzi né le pagine usate da E1-E4 per misurare (il sito è cambiato per il nuovo design, vedi sotto).
- Rivisto l'8/12/2026, prima che la misura partisse (0 abbonati): la Panoramica ha la guida "Primi passi" in 4 passi (profilo, domande, primo controllo, prima azione fatta) come Inordine e Dichiaro, al posto della scheda vuota "Dicci chi sei". Il quarto passo spinge proprio la metrica di E5: l'esperimento si legge come "azioni di riserva + Panoramica + Primi passi", non come singolo cambiamento.

**E7 · Fidelizzazione: il valore del mese davanti al cliente** (avviato l'8/12/2026; la misura parte con i primi abbonati: lettura a 3 mesi dal decimo abbonato di ciascun prodotto)
- Leva: fidelizzazione. Perché ora: misura e canale dipendono da Pietro e sono già in esperimento (E1-E4), l'attivazione ha E5 (Citato) e i "Primi passi" (Inordine, Dichiaro); sulla fidelizzazione non c'era niente. Nel modello l'abbandono mensile (3%, ipotesi) decide il tetto dell'MRR, e nessuna delle tre app mostrava al cliente, mese per mese, cosa ha ottenuto: il titolare che paga non vede il lavoro dell'ufficio.
- Ipotesi: se ogni mese il cliente ha una pagina stampabile con il valore misurato (ore recuperate e righe giuste al primo colpo per Inordine, archivio pronto e fornitori in ritardo per Dichiaro, cosa è cambiato rispetto al controllo precedente per Citato), l'abbandono a 3 mesi resta sotto il 3% al mese e almeno metà degli abbonati apre la pagina ogni mese.
- Cambiamento: Inordine `/app/resoconto` (Resoconto del mese: ore recuperate con i minuti dichiarati, righe giuste al primo colpo, tempo mediano tra arrivo e conferma, clienti del mese, abbinamenti imparati, fonti degli ordini, confronto con il mese prima, navigazione tra i mesi). Dichiaro `/app/resoconto` (Stato dell'archivio: archivio pronto, fascicoli completi, richieste in attesa e la più vecchia, voci che mancano più spesso, fornitori con attesa; frase "non certifica la conformità"). Citato: riquadro "Cosa è cambiato dal controllo precedente" in Panoramica (risposte in cui ora ti nominano o non più, per stessa domanda e stesso assistente; concorrenti nuovi e usciti; avviso che una singola risposta è un segnale e non un risultato). Voci di menu e link dalla Panoramica.
- Metrica: abbandono a 3 mesi per prodotto (Stripe, quando collegato; prima `accounts.status`); evento `resoconto_aperto` per abbonato al mese (Inordine, Dichiaro). Successo: abbandono ≤3%/mese e ≥50% di aperture mensili; fallimento: <20% di aperture → il valore va portato fuori dall'app (riepilogo email mensile, che richiede SMTP e il via di Pietro).
- Conflitti: nessuno. Non tocca prezzi, sito, `/demo` (E6) né le azioni di Citato (E5): il riquadro di Citato sta in Panoramica ma misura il valore dopo il secondo controllo, E5 misura l'azione dopo il primo.

## Cambiamenti collegati (non esperimenti)
- 7/12/2026 · Inordine: guida "Primi passi" e catalogo/ordine d'esempio per arrivare al primo ordine confermato senza preparare un CSV (attivazione). Da misurare quando ci saranno abbonati: tempo tra abbonamento e primo ordine confermato.
- 7/12/2026 · Inordine: elenchi dei piani sul sito allineati a quello che l'app fa davvero (niente funzioni promesse e assenti).
- 7/12/2026 · Dichiaro: "Primi passi" in Panoramica, scheda d'esempio, domanda sul marchio in cima al fascicolo, checklist con conteggio (attivazione). Da misurare con i primi abbonati: tempo tra abbonamento e primo fascicolo con una voce "Presente"; quota di articoli con ruolo "Da capire" dopo 7 giorni.
- 7/12/2026 · Tutti e tre i siti: nuovo design delle home e delle pagine del sito (richiesta di Pietro), stessi testi, prezzi, dati strutturati e moduli. Le misure di E1-E4 vanno lette separando prima e dopo il 7/12 pomeriggio: un cambio di conversione in quei giorni può dipendere dal design e non dall'esperimento.

- 7/12/2026 (sera) · Tutti e tre i siti: secondo nuovo design della giornata, su richiesta di Pietro (più premium, meno "da AI"): Citato "Rassegna" (carta, inchiostro, matita rossa), Inordine "Distinta" (grafite e verde del visto), Dichiaro "Archivio" (verde cartella e kraft); movimento con GSAP e Lenis. App di Citato con la stessa identità. Testi, prezzi, dati strutturati e moduli invariati. Le misure di E1-E4 vanno lette separando prima e dopo il 7/12 sera.
- 7/12/2026 (sera) · Inordine: revisione dell'ordine riga per riga ("x di n righe a posto", "Prossima da controllare", "Va bene così", riga evidenziata nel testo originale) e lettura di riserva senza righe spazzatura (attivazione: arrivare al primo ordine confermato con meno dubbi). Da misurare con i primi abbonati: minuti tra apertura e conferma dell'ordine.
- 7/12/2026 (notte) · Tutti e tre i siti e le app: terzo design della giornata, su richiesta di Pietro (stile Bending Spoons con schermate vere dei prodotti). Testi, prezzi, dati strutturati e moduli invariati. Le misure di E1-E6 vanno lette separando prima e dopo l'8/12: il cambio di design può spiegare da solo variazioni di conversione.
- 7/12/2026 · Citato: testi del sito corretti da "3 ripetizioni" a "ogni mese le stesse domande" (il controllo non ripete la domanda nello stesso giro).
- 8/12/2026 · Tutti e tre i siti e le app: identità diversa per prodotto sulla base Bending Spoons (richiesta di Pietro: "rendi unico ognuno dei prodotti"). Inordine "Banco ordini" (Archivo largo, parole d'accento come etichette di codice su verde lime, schede a scontrino, nero grafite con griglia millimetrata), Dichiaro "Fascicolo" (Fraunces, carta calda, nero bruno, schede a cartellina), Citato "Rassegna" (Instrument Serif per tutti i titoli, blu inchiostro, evidenziatore giallo, schede a fumetto). Le app prendono caratteri e fondi del proprio sito. Testi, prezzi, dati strutturati, moduli e `/demo` invariati. Quarto cambio di design in due giorni: le misure di E1-E6 vanno lette dall'8/12 in poi, senza confrontare con i giorni precedenti.
- 8/12/2026 · Dichiaro: lettura di riserva della scheda quando l'AI non è attiva o non risponde: componenti dalle righe "- nome: materiale", voci citate nel testo segnate "Da verificare" (mai "Presente"), "non allegata" resta "Da chiedere" con la frase del documento, riferimenti alla vecchia direttiva 94/62/CE segnalati. Prima l'errore dell'AI faceva perdere la scheda e senza AI tutte le voci erano "Da chiedere" (attivazione).
- 8/12/2026 · Inordine: la lettura di riserva rispetta la taglia chiesta ("guanti nitrile tg L" non finisce più sulla M); il contatore "Ordini letti" (e "Schede analizzate" in Dichiaro) si aggiorna subito dopo la lettura invece che al ricaricamento.

## Storico degli esperimenti

| Data | Esperimento | Ipotesi | Cosa è cambiato | Metrica | Risultato |
|---|---|---|---|---|---|
| 2026-12-07 | E1 Misura | con visite ed eventi si trova la leva più debole | Vercel Analytics + 2 eventi sui tre siti | visite e tasso visita → demo per prodotto | in misura fino al 21/12/2026 (bloccato: Web Analytics non attivo) |
| 2026-12-07 | E2 Contatti Dichiaro | 1 risposta su 6 email mirate | 6 email inviate il 7/12, contatti nella scheda Pipeline | risposte e chiamate in 2 settimane | in misura fino al 21/12/2026 |
| 2026-12-07 | E3 Contatti Inordine · E4 Contatti Citato | 1 risposta su 6 per prodotto | 12 bozze Gmail + scheda "Da approvare" | risposte, chiamate, audit in 2 settimane dall'invio | bozze in attesa del via di Pietro |
| 2026-12-07 | Contatti con orari (fuori registro) | come E2 | 15 email inviate (5 per prodotto) | risposte e chiamate | in misura fino al 21/12/2026 · 0 risposte alle 17:00 UTC |
| 2026-12-07 | E6 Demo → pilota Inordine | richiesta subito sotto il risultato → ≥1 su 10 demo | modulo di pilota nel risultato della demo | richieste da /demo ÷ demo riuscite | in misura fino al 21/12/2026 (min. 30 demo) |
| 2026-12-07 | E5 Attivazione Citato | piano mai vuoto → azioni fatte | azioni di riserva + nuova Panoramica | % abbonati con un'azione fatta in 14 giorni | in attesa dei primi abbonati |
| 2026-12-08 | E7 Fidelizzazione | valore del mese visibile → abbandono ≤3%/mese | Resoconto del mese (Inordine), Stato dell'archivio (Dichiaro), Cosa è cambiato (Citato) | abbandono a 3 mesi, `resoconto_aperto` al mese | in attesa dei primi abbonati (lettura a 3 mesi dal decimo abbonato) |

## Cosa serve da Pietro (in ordine di effetto)
1. Collegare Stripe (chiavi, webhook, portale clienti) nei tre progetti. (`ANTHROPIC_API_KEY` e `SUPABASE_SERVICE_ROLE_KEY` già inserite, conferma di Pietro dell'8/12.)
2. Attivare Web Analytics nei progetti Vercel inordine, dichiaro, citato (Project → Analytics → Enable).
3. Verificare i siti in Google Search Console e inviare le sitemap.
10. Inserire ragione sociale, partita IVA e sede vere in `lib/site.ts` dei tre siti (`legal.company`, `legal.vat`, `legal.address`): oggi il footer di tutti e tre dice "Nome Azienda S.r.l. · P.IVA da inserire". Servono per termini, fatture Stripe e per l'obbligo di indicare la partita IVA sul sito (art. 35 DPR 633/1972; da confermare con il commercialista).
4. Rispondere alle email di E2 (inviate il 7/12) e segnare risposte e chiamate nella scheda Pipeline; un solo sollecito dal 14/12.
5. Figma: per usarlo nei giri automatici serve un posto Full o Dev su un piano Professional (oggi posto "View" su Starter: bloccato dopo 4 chiamate anche il 7/12 sera).
9. Rispondere entro un giorno alle richieste di pilota che arrivano dalla demo di Inordine (E6): sono nella tabella `leads` di Supabase con pagina `/demo`.
6. Imballaggi 360 ha ricevuto due email il 7/12: al massimo un sollecito, dal 14/12.
7. Decidere se il controllo di Citato deve ripetere ogni domanda più volte (più affidabile, costo AI × n).
8. Fare 10 interviste a distributori (`inordine/docs/ux/traccia-intervista.md` per Inordine, `dichiaro/docs/ux/traccia-intervista.md` per Dichiaro) e segnare ogni contatto nel foglio "Pipeline vendite".
