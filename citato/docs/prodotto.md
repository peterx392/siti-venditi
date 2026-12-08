# Citato · app per abbonati

## Problemi (brainstorming con titolari di attività locali, brand e aziende B2B)
1. Non sanno cosa rispondono ChatGPT, Claude, Gemini e Perplexity quando un cliente chiede un consiglio nel loro settore.
2. Non sanno quali concorrenti vengono citati al posto loro e perché.
3. Non sanno quali fonti usano le AI (recensioni, directory, articoli, siti di settore).
4. Non sanno cosa fare in pratica, e gli strumenti SEO sono pieni di gergo.
5. Una misura sola non basta: serve vedere se migliora nel tempo.
6. Non hanno tempo: vogliono una lista breve di azioni, in italiano.

## Soluzioni
| Problema | Soluzione nell'app |
|---|---|
| 1 | Domande dei clienti (suggerite dall'AI, modificabili) poste agli assistenti con ricerca web |
| 2 | Per ogni domanda: chi è citato, in che posizione, e se ci sei tu |
| 3 | Classifica delle fonti più citate, con link |
| 4 | Piano d'azione: 5-8 azioni concrete con spunta "fatto" |
| 5 | Storico dei punteggi e controllo automatico mensile; "Cosa è cambiato dal controllo precedente" in Panoramica (risposte guadagnate e perse, concorrenti nuovi) |
| 6 | Report di una pagina, stampabile, scritto semplice |
| 7 | Kit visibilità: il lavoro di un consulente SEO locale e social in voci chiare (perché, come, fonte), con dati strutturati, messaggi per le recensioni e testi dei profili già scritti |

## Onestà del metodo
- Le risposte delle AI cambiano: misuriamo e mostriamo le risposte reali, senza promettere posizioni.
- Gli assistenti misurati sono quelli con chiave API configurata (Claude sempre; ChatGPT, Perplexity, Gemini se attivi).

## Schermate
- Panoramica · Domande · Controlli (storico e dettaglio) · Piano d'azione · Kit visibilità (`/app/kit`, 6 aree) · Fonti · Profilo attività · Impostazioni e abbonamento

## Piani e limiti
- Locale 29 €/mese: 15 domande · Brand 79 €/mese: 40 domande · B2B Pro 199 €/mese: 100 domande. Controlli manuali: 2 al mese (Locale), 4 (Brand), 8 (B2B Pro), come in `lib/app-config.ts` (corretto il 7/12/2026: prima qui c'era 4/10/20).

## Aggiornamenti del 7 dicembre 2026
- Se l'analisi AI finale non risponde, il piano d'azione riceve azioni ricavate dai fatti misurati (fonti consultate, sito mai citato, controlli tecnici falliti): prima restava vuoto.
- Il controllo pone ogni domanda una volta per assistente: non ci sono ripetizioni nello stesso controllo. Il sito ora dice "ogni mese le stesse domande". Da decidere se aggiungere ripetizioni (costo AI × n).
- Sito e app hanno la stessa identità "Rassegna" (vedi `docs/ux/2026-12-07-rassegna.md`).

## Aggiornamenti dell'8 dicembre 2026
- Panoramica con "Primi passi" (profilo, domande, primo controllo, prima azione fatta) come Inordine e Dichiaro.
- Riquadro "Cosa è cambiato dal controllo precedente" (esperimento E7 in docs/crescita.md).
- Sito e app con l'identità "Rassegna" sulla base Bending Spoons: titoli in Instrument Serif, evidenziatore giallo, blu inchiostro.

## Aggiornamenti dell'8 dicembre 2026 (pomeriggio)
- Kit visibilità in tutti i piani, con riquadro in Panoramica (fatte / totali e i tre passi con più effetto). Limiti: 120 testi scritti con l'AI e 40 controlli del sito al mese; senza AI i testi usano modelli con "[da completare: …]" invece di inventare.
- Pagina `/casi-studio`: solo ricerche pubblicate e verificabili, numeri con il loro contesto; quando si cambia un numero si aggiorna `EVIDENCE_CHECKED` in `lib/evidence.ts`.
- Il controllo tecnico del sito ha 19 verifiche pesate e dice come sistemare ogni problema.
