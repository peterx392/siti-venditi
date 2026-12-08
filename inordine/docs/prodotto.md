# Inordine · app per abbonati

## Problemi (brainstorming con chi lavora in un ufficio ordini)
1. Gli ordini arrivano in 5 forme diverse: testo email, PDF del gestionale del cliente, foto di un foglio, Excel, WhatsApp inoltrato.
2. Il cliente scrive con le sue parole ("film trasparente 23 micron"), non con il codice articolo interno.
3. Ricopiare a mano costa 6-10 minuti a ordine e un codice sbagliato vuol dire reso, spedizione e cliente scontento.
4. Ogni cliente ha le sue abitudini (unità di misura, confezioni, nomi): chi è in ufficio da anni le sa, il nuovo no.
5. Non si sa quali ordini sono ancora da inserire: la casella email è la lista delle cose da fare.
6. Il gestionale vuole i dati nel suo formato, senza righe dubbie.
7. Nessuno vuole un software che "decide da solo": serve il controllo finale di una persona.
8. Il titolare non sa quanto tempo fa risparmiare (o perdere) l'ufficio ordini.
9. I clienti chiedono schede tecniche, schede di sicurezza e certificati di quello che hanno comprato: oggi si cercano a mano nelle cartelle, fornitore per fornitore.

## Soluzioni
| Problema | Soluzione nell'app |
|---|---|
| 1 | Una sola "Posta ordini": incolli il testo o carichi PDF, foto, Excel, CSV. Indirizzo di inoltro email pronto (webhook) |
| 2 | L'AI abbina ogni riga al catalogo del cliente (codice, descrizione, unità) con un livello di confidenza |
| 3 | Bozza d'ordine pronta in pochi secondi; si controlla solo ciò che è evidenziato |
| 4 | "Memoria cliente": ogni correzione diventa un alias usato negli ordini successivi dello stesso cliente |
| 5 | Elenco ordini con stato: da verificare, confermato, esportato |
| 6 | Export CSV standard e formato pronto per Danea Easyfatt; nessun ordine esce senza conferma |
| 7 | Righe incerte in giallo, alternative proposte, pulsante "Conferma ordine" sempre umano |
| 8 | Cruscotto: ordini del mese, righe corrette, minuti risparmiati stimati, limite del piano. Resoconto del mese stampabile per il titolare, con il confronto sul mese prima |
| 9 | "Documenti ai clienti": acquisti importati dal gestionale, PDF dei fornitori caricati una volta; per ogni cliente l'app abbina ogni prodotto venduto al fornitore dell'ultimo acquisto prima della vendita e prepara la mail con tutti i documenti (link e ZIP), più la richiesta ai fornitori per quelli che mancano |

## Cosa NON fa (scelta voluta, per restare semplice)
- Non scrive nel gestionale in automatico senza conferma.
- Non gestisce magazzino, prezzi o fatture.
- Non manda email da solo: prepara la mail con i documenti, la manda chi lavora dal proprio programma di posta.

## Schermate
- Panoramica · Posta ordini (nuovo ordine) · Ordini · Dettaglio ordine (revisione) · Catalogo · Clienti (con documenti da mandare, scheda per cliente) · Fornitori e documenti (acquisti e PDF) · pagina pubblica `/d/[codice]` per scaricare i documenti · Resoconto del mese (stampabile, dall'8/12/2026) · Impostazioni e abbonamento

## Piani e limiti
- Start 149 €/mese: 300 ordini/mese · Pro 299 €/mese: 1.000 ordini/mese · Su misura: su contatto.
