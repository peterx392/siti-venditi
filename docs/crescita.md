# Crescita verso 100.000 € di MRR

Aggiornato il 7 dicembre 2026 (secondo giro della giornata). Prezzi IVA esclusa. "Misurato" = dato letto con la fonte indicata; "ipotesi" = stima nostra, da sostituire appena c'è un dato.

## Dove siamo
**MRR misurato: 0 €** (Supabase `accounts`: 0 account, 0 abbonamenti al 7/12/2026; Stripe non ancora collegato). Distanza dall'obiettivo: **100.000 €**.

Prerequisiti mancanti per vendere (dal README e dai controlli di oggi): `ANTHROPIC_API_KEY` e `SUPABASE_SERVICE_ROLE_KEY` in produzione, Stripe (chiavi e webhook), Vercel Web Analytics attivo, SMTP e codice `{{ .Token }}` nell'email di accesso di Supabase. Finché mancano, nessun visitatore può diventare abbonato e, senza chiave AI, l'app legge gli ordini con il metodo di riserva (molto meno preciso).

## Scomposizione dell'obiettivo

| Prodotto | Quota MRR | Ricavo medio per cliente | Clienti necessari | Mercato raggiungibile | Quota di mercato richiesta |
|---|---:|---:|---:|---|---|
| Inordine | 45.000 € | 231 € (ipotesi: 55% Start 149, 40% Pro 299, 5% Su misura 590) | 195 | SAM ≈ 5.100 distributori (business plan, da dati Registro Imprese luglio 2026 × 35% ipotesi) | 3,8% |
| Dichiaro | 30.000 € | 229 € (ipotesi: 60% Distributore 149, 40% Distributore Pro 349; il Check PPWR da 290 € è una tantum e non entra nell'MRR) | 131 | SAM ≈ 3.183 distributori (business plan: 13.661 imprese della filiera packaging × 23,3% distribuzione, Osservatori di Filiera febbraio 2026; da verificare sul Registro Imprese) | 4,1% |
| Citato | 25.000 € | 83 € (ipotesi: 40% a 29, 40% a 79, 20% a 199) | 301 | molto ampio (attività locali e PMI); il limite è il costo di acquisizione, non il mercato | < 0,1% (ipotesi) |
| **Totale** | **100.000 €** | | **627** | | |

Lettura: Inordine ha il ricavo per cliente più alto e un mercato misurabile, ma ogni cliente richiede vendita diretta. Citato richiede il doppio dei clienti a un prezzo basso: funziona solo con un'acquisizione quasi automatica (sito, AI, partner agenzie). Dichiaro ha una scadenza normativa che crea urgenza (obblighi PPWR dal 12 agosto 2026), ma per un distributore senza marchio proprio l'obbligo di legge è leggero (lo schema di decreto del 3/12/2026 esclude i distributori dall'EPR): il bisogno va misurato con le interviste. Nel suo business plan Dichiaro arriva a ~33.600 € di MRR a fine 2029 (ipotesi). Nel modello del business plan Inordine arriva a ~52.000 € di MRR a fine 2029: l'obiettivo complessivo non è raggiungibile prima del 2029 con la sola vendita del fondatore (ipotesi).

## Imbuto per prodotto (7 dicembre 2026, ricontrollato alle 07:00 UTC)

| Passaggio | Inordine | Dichiaro | Citato | Fonte |
|---|---|---|---|---|
| Visite (mese) | non misurato | non misurato | non misurato | Vercel Web Analytics non attivo (API: "Web Analytics not found") |
| Demo provate | 0 | 0 | 0 | misurato: Supabase `demo_runs` (le 2 righe del 7/12 alle 01:14-01:16 UTC sono prove tecniche: dati d'esempio e test@example.com) |
| Contatti | 0 | 0 | 0 | misurato: Supabase `leads` (1 riga di prova con test@example.com su Citato, esclusa) |
| Chiamate | 0 | 0 | 0 | misurato: foglio "Pipeline vendite", scheda Pipeline vuota; scheda "Da approvare": 6 bozze Dichiaro (E2) |
| Abbonati | 0 | 0 | 0 | misurato: Supabase `accounts` |
| Abbonati dopo 3 mesi | n.d. | n.d. | n.d. | — |

Tassi di lavoro (ipotesi, uguali per i tre finché non ci sono dati): visita → demo 8%, demo → contatto 25%, contatto → chiamata 60%, chiamata → abbonato 30%, abbonato attivo dopo 3 mesi 91% (abbandono 3% al mese).

## Leva più debole
**Misura (e, subito dopo, la possibilità stessa di pagare).** Al 7/12 alle 07:00 UTC l'API di Vercel risponde ancora "Web Analytics not found": E1 resta bloccato finché Web Analytics non viene attivato. Con traffico quasi nullo su siti appena pubblicati, la leva subito dopo è il **canale**: senza contatti diretti l'imbuto non parte. Non sappiamo quante persone visitano i siti, quindi non sappiamo se il problema è il traffico, la demo o la chiusura. Le leve successive dipendono da Pietro: attivare Stripe e la chiave AI (senza, l'imbuto finisce prima dell'abbonamento) e avviare i primi contatti diretti.

## Esperimenti in corso
**E1 · Misura su tutti e tre i siti** (avviato il 7/12/2026, in misura fino al 21/12/2026)
- Ipotesi: con il conteggio delle visite e due eventi chiave sapremo entro 2 settimane qual è il passaggio più debole dell'imbuto per ciascun prodotto.
- Cambiamento: `@vercel/analytics` 2.0.1 nei tre siti (cookieless, solo sul deploy Vercel), eventi `demo_completata` (demo riuscita) e `contatto_inviato` (modulo contatti), privacy aggiornata. Demo, contatti e account restano anche in Supabase.
- Metrica: visite per prodotto e tasso visita → demo calcolabile dal 21/12. Successo = numeri disponibili per tutti e tre i siti; fallimento = API ancora "not found" (Web Analytics non attivato).
- Nota: gli eventi personalizzati di Vercel richiedono un piano a pagamento; se il piano non li include, demo e contatti si leggono comunque da Supabase.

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

## Cambiamenti collegati (non esperimenti)
- 7/12/2026 · Inordine: guida "Primi passi" e catalogo/ordine d'esempio per arrivare al primo ordine confermato senza preparare un CSV (attivazione). Da misurare quando ci saranno abbonati: tempo tra abbonamento e primo ordine confermato.
- 7/12/2026 · Inordine: elenchi dei piani sul sito allineati a quello che l'app fa davvero (niente funzioni promesse e assenti).
- 7/12/2026 · Dichiaro: "Primi passi" in Panoramica, scheda d'esempio, domanda sul marchio in cima al fascicolo, checklist con conteggio (attivazione). Da misurare con i primi abbonati: tempo tra abbonamento e primo fascicolo con una voce "Presente"; quota di articoli con ruolo "Da capire" dopo 7 giorni.
- 7/12/2026 · Tutti e tre i siti: nuovo design delle home e delle pagine del sito (richiesta di Pietro), stessi testi, prezzi, dati strutturati e moduli. Le misure di E1-E4 vanno lette separando prima e dopo il 7/12 pomeriggio: un cambio di conversione in quei giorni può dipendere dal design e non dall'esperimento.

## Storico degli esperimenti

| Data | Esperimento | Ipotesi | Cosa è cambiato | Metrica | Risultato |
|---|---|---|---|---|---|
| 2026-12-07 | E1 Misura | con visite ed eventi si trova la leva più debole | Vercel Analytics + 2 eventi sui tre siti | visite e tasso visita → demo per prodotto | in misura fino al 21/12/2026 (bloccato: Web Analytics non attivo) |
| 2026-12-07 | E2 Contatti Dichiaro | 1 risposta su 6 email mirate | 6 email inviate il 7/12, contatti nella scheda Pipeline | risposte e chiamate in 2 settimane | in misura fino al 21/12/2026 |
| 2026-12-07 | E3 Contatti Inordine · E4 Contatti Citato | 1 risposta su 6 per prodotto | 12 bozze Gmail + scheda "Da approvare" | risposte, chiamate, audit in 2 settimane dall'invio | bozze in attesa del via di Pietro |

## Cosa serve da Pietro (in ordine di effetto)
1. Inserire in Vercel `ANTHROPIC_API_KEY` e `SUPABASE_SERVICE_ROLE_KEY` nei tre progetti; collegare Stripe (chiavi, webhook, portale clienti).
2. Attivare Web Analytics nei progetti Vercel inordine, dichiaro, citato (Project → Analytics → Enable).
3. Verificare i siti in Google Search Console e inviare le sitemap.
4. Rispondere alle email di E2 (inviate il 7/12) e segnare risposte e chiamate nella scheda Pipeline; un solo sollecito dal 14/12.
5. Fare 10 interviste a distributori (`inordine/docs/ux/traccia-intervista.md` per Inordine, `dichiaro/docs/ux/traccia-intervista.md` per Dichiaro) e segnare ogni contatto nel foglio "Pipeline vendite".
