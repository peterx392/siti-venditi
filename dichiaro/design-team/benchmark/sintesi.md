# Sintesi del benchmark — Dichiaro

> Nota dell'orchestratore: la ricerca si è interrotta per il limite di utilizzo. Questa sintesi usa i lotti salvati (`_benchmark-comune/lotto-c.md`: Speakeasy, Every, Shopify Editions, OpenAI, Loti AI, Delphi, Daylight, Cyera; `dichiaro/design-team/benchmark/lotto-b.md`: GOV.UK, Rijksmuseum, UNESCO Virtual Museum, CSCS report) e le indicazioni del brief. I punti non verificati a vista sono segnati.

## Pattern ricorrenti
- L'unità del sito è la scheda, non la sezione (GOV.UK summary/task list, Rijksmuseum scheda oggetto con numero d'inventario).
- Stato e data sono testo ("Aggiornato il…", "presente / da chiedere").
- Il vuoto è un contenuto dichiarato (UNESCO Virtual Museum): ciò che manca ha dignità grafica, senza allarme.
- Font per tipo di documento (OpenAI: serif per i testi lunghi, grotesk UI, mono per codice).
- Sobrietà come prova di competenza (GOV.UK).

## Anti-pattern
Sigilli, timbri "approvato", countdown, rosso sanzioni, griglie di card con icona.

## Mosse trasferibili
1. **La scheda catalografica come unità**: codice articolo in mono come numero d'inventario, righe di campi, stato testuale, fonte. Usata in hero, come funziona, cosa fa/non fa. (Rijksmuseum, GOV.UK)
2. **Riga "verificato al…" sotto ogni regola normativa**, in mono piccolo. (GOV.UK)
3. **Il documento mancante disegnato**: riga tratteggiata "da chiedere a: fornitore". (UNESCO)
4. **Fraunces più asciutto** (SOFT 0, opsz alto, peso 400-460) per i titoli, Geist per l'interfaccia, Geist Mono per riferimenti/codici/date. (OpenAI)
5. **Linguette da cartella** per il bivio "Vendo imballaggi / Compro con il mio marchio". (brief, metafora fascicolo)
6. **Colonna "Fa / Non fa"** come registro a due colonne: il limite come prova di serietà. (GOV.UK, brief)
