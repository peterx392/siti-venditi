# Sintesi del benchmark — Inordine

> Nota dell'orchestratore: la ricerca si è interrotta per il limite di utilizzo. Questa sintesi usa i lotti salvati (`_benchmark-comune/lotto-c.md`: Speakeasy, Every, Shopify Editions, OpenAI, Loti AI, Delphi, Daylight, Cyera; `dichiaro/design-team/benchmark/lotto-b.md`: GOV.UK, Rijksmuseum, UNESCO Virtual Museum, CSCS report) e le indicazioni del brief. I punti non verificati a vista sono segnati.

## Pattern ricorrenti
- Trio serif/grotesk + grotesk di testo + mono con ruoli fissi (6 siti su 8 del lotto C). Il mono porta dati ed etichette di sistema.
- Il prodotto si mostra con mockup HTML che cambiano stato (Speakeasy: righe di stato che si alternano; Loti: azioni binarie). Il motion racconta il prodotto.
- Struttura visibile: filetti da 1 px, intestazioni di colonna, crocette agli incroci (Speakeasy).
- Lo stato è testo, non solo colore (GOV.UK task list).

## Cosa distingue i migliori
Un'unità ripetuta (la riga, la scheda) usata in tutto il sito invece di sezioni con layout sempre diversi o sempre uguali.

## Anti-pattern
Griglie di card con icona ripetute in ogni sezione; glow e gradienti "AI"; statistiche grandi che sono in realtà esempi.

## Mosse trasferibili
1. **La riga d'ordine come unità del sito**: come funziona, funzionalità e guide diventano righe di un modulo con numero di riga, intestazioni di colonna e filetti. (Speakeasy, GOV.UK)
2. **Mockup che cambia stato**: nell'hero il codice passa da "—" al codice abbinato e compare il visto dell'operatore. (Speakeasy)
3. **Display grotesk con larghezza ridotta da listino** + Geist per il testo + Geist Mono per codici: tre voci con ruoli rigidi. (OpenAI, lotto C pattern 1)
4. **Il "visto" come segno del marchio**: il timbro-visto petrolio chiude ogni ordine e chiude la pagina. (brief)
5. **Calcolatore al posto delle statistiche**: la prova economica la fa il visitatore. (brief, anti-pattern statistiche)
6. **Listino prezzi come tabella**, non card flottanti. (cataloghi tecnici, filone B del brief, non verificato a vista)
