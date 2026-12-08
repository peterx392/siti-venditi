# Dichiaro · app per abbonati

## Problemi (brainstorming con un ufficio qualità di un distributore di imballaggi)
1. Dal 12 agosto 2026 servono dichiarazione UE di conformità e documentazione tecnica per ogni imballaggio venduto, ma i documenti sono sparsi tra email e cartelle.
2. Non è chiaro chi è "fabbricante": chi stampa il proprio marchio lo diventa senza saperlo.
3. Le schede dei fornitori sono PDF diversi uno dall'altro: capire cosa c'è e cosa manca richiede ore.
4. Chiedere documenti ai fornitori vuol dire email, solleciti, e perdere il filo di chi ha risposto.
5. I clienti chiedono "mandami la dichiarazione": si cerca, si allega, si rimanda ogni volta.
6. Le regole cambiano (atti delegati, decreto sanzioni): serve sapere cosa si aggiorna.
7. Il titolare vuole sapere in un colpo d'occhio quanto è pronta l'azienda.

## Soluzioni
| Problema | Soluzione nell'app |
|---|---|
| 1 | Un fascicolo per articolo, con documenti e checklist PPWR sempre davanti |
| 2 | Domande semplici sul ruolo per ogni articolo (vendo/stampo il mio marchio) con spiegazione |
| 3 | Carichi la scheda: l'AI legge componenti, materiali e documenti presenti, e segna i vuoti. Se l'AI non risponde, una lettura di riserva ricava componenti e voci citate ("Da verificare") dal testo |
| 4 | Fornitori e richieste: l'AI scrive la richiesta, tu la mandi, l'app traccia stato e solleciti |
| 5 | Link pubblico del fascicolo per il cliente (sola lettura, revocabile) |
| 6 | Registro "verificato al" con la data di ogni regola e un'area novità |
| 4 bis | "Prepara tutte le richieste": una bozza per fornitore con tutti i vuoti dei suoi articoli, in un clic |
| 5 bis | Link unico per cliente: una pagina con lo stato di tutti i suoi imballaggi |
| 7 | Panoramica: percentuale di completezza, articoli con vuoti, richieste aperte. Stato dell'archivio stampabile: voci che mancano più spesso e fornitori in ritardo |

## Cosa NON fa
- Non certifica la conformità: organizza e verifica i documenti. La responsabilità resta dell'operatore economico.

## Schermate
- Panoramica (con "Primi passi" finché non sono fatti: prima scheda, ruolo, richiesta al fornitore, link al cliente; scheda d'esempio in `/app/analizza?esempio=1`) · Articoli · Fascicolo (dettaglio) · Analizza le schede (tante insieme o una sola) · Link per un cliente (`/app/articoli/pacchetto`, pagina pubblica `/f/pacchetto`) · Fornitori e richieste · Stato dell'archivio (stampabile, dall'8/12/2026) · Impostazioni e abbonamento · Pagina pubblica /f/[codice]

## Piani e limiti
- Distributore 149 €/mese: 300 articoli · Distributore Pro 349 €/mese: 2.000 articoli e link per i clienti. Check PPWR (290 € una tantum) resta un servizio su contatto.
