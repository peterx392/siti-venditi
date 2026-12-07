# Inordine Business Plan

Versione del 7 dicembre 2026 · documento interno per le decisioni del fondatore · tutte le cifre in euro, IVA esclusa.

Legenda: **[misurato]** dato osservato con la fonte; **[fonte]** dato esterno con fonte e anno; **[ipotesi]** stima nostra, con il motivo. Nessuna cifra di questo documento è una promessa di risultato.

## 1. Sintesi

**In una frase: Inordine è pronto come prodotto, ma non ha ancora né un cliente né una misura della domanda; il piano dice quanto vale il mercato se i numeri ipotizzati reggono e quali prove servono per saperlo.**

- **Cosa.** Un servizio web che legge gli ordini dei clienti arrivati per email, PDF, foto o messaggio, abbina ogni riga ai codici del catalogo del distributore, evidenzia le righe incerte e, dopo la conferma di una persona, esporta l'ordine in CSV o nel file XML per Danea Easyfatt. Le correzioni diventano memoria per cliente.
- **Per chi.** Grossisti e distributori B2B italiani con 10-249 addetti (forniture industriali, imballaggio, ferramenta, materiale elettrico, idraulica) dove qualcuno ricopia ogni giorno gli ordini nel gestionale.
- **Perché noi.** Prodotto in italiano, prezzi pubblici, prova sul proprio ordine in due minuti, conferma umana sempre presente, fondatore raggiungibile in Lombardia. Non c'è ancora un vantaggio difendibile dimostrato (vedi §6 e i punti deboli).
- **Quanto serve.** Nessun capitale esterno per il primo anno nello scenario di base: i costi fissi sono circa 280 € al mese più il tempo del fondatore. Serve soprattutto tempo commerciale del fondatore (vedi §11).
- **Cosa ci si può aspettare.** Con le ipotesi della §10, circa 38 clienti e 8.700 € di MRR a fine 2027, 225 clienti e 52.000 € di MRR a fine 2029. Sono proiezioni da ipotesi non ancora misurate, non previsioni.

## 2. Problema e opportunità

**Conclusione: il lavoro di ricopiatura esiste ed è quotidiano, ma quanto costa davvero a un distributore non l'abbiamo ancora misurato su nessun cliente.**

- Gli ordini arrivano in forme diverse (testo libero, PDF del gestionale del cliente, foto, messaggi) e con le parole del cliente ("il solito nastro da 48"), non con il codice interno. [ipotesi, da `docs/prodotto.md`, brainstorming con chi lavora in un ufficio ordini]
- Ricopiare un ordine richiede 6-10 minuti; un codice o un'unità sbagliati generano reso, nuova spedizione e cliente scontento. [ipotesi: stima del brainstorming, mai cronometrata su un cliente]
- Le abitudini dei clienti (nomi, confezioni, unità) sono nella testa di chi lavora in ufficio da anni: un nuovo assunto le impara sbagliando. [ipotesi]
- I software di "intelligent document processing" esistono, ma quelli verificati sono generici o pensati per aziende grandi (vedi §6).

## 3. Prodotto

**Conclusione: il flusso completo dall'ordine al file per il gestionale funziona; da questo giro un nuovo abbonato arriva al primo ordine confermato in 4 clic anche senza il proprio listino.**

| Funzione | Stato (codice al 7/12/2026) |
|---|---|
| Lettura di testo, PDF, foto, CSV con il modello Claude Haiku 5.5 | presente (`lib/orders.ts`) |
| Abbinamento al catalogo con livello di confidenza e alternative | presente |
| Memoria delle correzioni per cliente (alias) | presente |
| Export CSV e XML per Danea Easyfatt | presente |
| Indirizzo email di inoltro (piano Pro) | presente (webhook `api/inbound`) |
| Primi passi, catalogo e ordine d'esempio | nuovo, 7/12/2026 |
| Collegamento diretto a gestionali via API, WhatsApp, report mensile | **assente**: tolto dalle promesse del sito il 7/12/2026 |

Cosa non fa, per scelta: non scrive nel gestionale senza conferma, non gestisce magazzino, prezzi o fatture.

## 4. Mercato

**Conclusione: il mercato raggiungibile in Italia vale circa 14 milioni di euro l'anno ai nostri prezzi; l'obiettivo a 3 anni ne richiede il 4-5%, una quota ambiziosa ma non assurda per un prodotto verticale.**

Derivazione:

| Livello | Definizione | Calcolo | Valore |
|---|---|---|---|
| TAM | Società di capitali del commercio all'ingrosso (ATECO 46) con 10-249 addetti | 12.955 (10-49) + 1.679 (50-249) = 14.634 imprese [fonte: Clientium su dati Registro Imprese, luglio 2026] × 231 € × 12 | 40,6 M€/anno |
| SAM | Quelle nei settori adatti e con ordini non strutturati (email, PDF, foto) | 14.634 × 35% [ipotesi: quota stimata dei settori a molti codici e ordini in testo libero; da verificare con le interviste] = 5.122 × 231 € × 12 | 14,2 M€/anno |
| SOM a 3 anni | Clienti raggiunti nel modello della §10 | 225 clienti = 4,4% del SAM × 231 € × 12 | 0,62 M€/anno di ricavi ricorrenti |

Contesto: l'intero settore G di ISTAT (ingrosso, dettaglio e riparazione veicoli) contava 1.009.433 imprese nel 2023 [fonte: ISTAT, "Settori produttivi – G", 2026]; non è un perimetro utilizzabile perché comprende il dettaglio. Il conteggio di Clientium esclude ditte individuali e società di persone e non assegna le imprese senza addetti dichiarati (34.502): il TAM è quindi un minimo.

Controllo dal basso (bottom-up): non possibile oggi, perché non abbiamo né liste di contatti qualificati né un tasso di conversione misurato. Va rifatto dopo le prime 20 chiamate.

Segmenti (ipotesi, in ordine di priorità): 1) distributori di forniture industriali e imballaggio 10-49 addetti in Lombardia; 2) materiale elettrico e idraulico; 3) distributori 50-249 addetti con più operatori (piano Pro o Su misura).

## 5. Modello di business

**Conclusione: abbonamento mensile per volume di ordini, con un ricavo medio ipotizzato di 231 € per cliente e un margine lordo vicino all'87%.**

| Piano | Prezzo (da `lib/app-config.ts` e `lib/site.ts`) | Limite |
|---|---|---|
| Start | 149 €/mese | 300 ordini letti al mese, catalogo fino a 5.000 articoli |
| Pro | 299 €/mese | 1.000 ordini al mese, indirizzo email di inoltro, supporto prioritario |
| Su misura | da 590 €/mese, su contatto | oltre 1.000 ordini al mese |
| Avvio assistito | da 990 € una tantum, facoltativo | collegamento casella, import catalogo, taratura |

Ricavo medio per cliente (ARPA) = 149 × 55% + 299 × 40% + 590 × 5% = **231,05 €** [ipotesi sul mix: nessun cliente ancora].

Costi per cliente al mese:
- AI: il codice usa Claude Haiku 5.5 (`lib/orders.ts`), listino ufficiale 0,10 $ per milione di token in ingresso e 0,50 $ in uscita per prompt sotto i 100.000 token [fonte: Anthropic, pagina prezzi API, consultata il 7/12/2026]. Con circa 6.000 token in ingresso e 1.500 in uscita un ordine costa circa 0,0014 $; mettiamo 0,005 € per ordine per tenere conto di PDF e foto [ipotesi prudente] → 250 ordini al mese = 1,25 €.
- Pagamenti con carta: 1,5% + 0,25 € a transazione [ipotesi: tariffa standard Stripe per carte UE, da verificare sul listino attuale].
- Supporto: 30 minuti al mese per cliente a 40 €/ora [ipotesi: costo opportunità del tempo del fondatore].
- Avvio assistito: 6 ore a 40 €/ora per ogni avvio venduto.

## 6. Concorrenza

**Conclusione: l'alternativa vera è il lavoro manuale; tra i software, nessuno di quelli verificati unisce prezzo pubblico, italiano e abbinamento al catalogo con memoria per cliente, ma non abbiamo una barriera che impedisca di farlo.**

| | Inordine | Lavoro manuale | Parseur | Conexiom | Esker |
|---|---|---|---|---|---|
| Cosa è | lettura ordini + abbinamento catalogo | impiegato che ricopia | estrazione dati da email e documenti, generica | automazione dell'inserimento ordini per distributori | suite di gestione ordini B2B |
| Prezzo pubblico | sì, da 149 €/mese | costo del personale | sì: 300 pagine 89 $/mese, 1.000 pagine 129 $/mese [fonte: parseur.com/pricing, 2026] | non verificato | non verificato |
| Lingua del prodotto | italiano | — | interfaccia multilingue, pagine in italiano presenti | inglese (pagina letta) | sito con pagine in italiano (esker.com/it) |
| Revisione umana prima dell'export | sempre | sì | non verificato | la pagina non mostra un passo di revisione | non verificato |

Fonti lette il 7/12/2026: parseur.com/pricing, conexiom.com/automated-order-entry-software. Per Esker solo l'esistenza della pagina italiana esker.com/it/soluzioni/order-cash/gestione-ordini/ (citata nelle guide del sito). Dove scritto "non verificato", non abbiamo una fonte.

Barriera: oggi nessuna dimostrata. Le candidate sono la memoria per cliente (migliora con l'uso e rende costoso cambiare) e i formati di import per i gestionali italiani. Vanno misurate (righe giuste al primo colpo nel tempo).

## 7. Acquisizione clienti (go-to-market)

**Conclusione: nessun canale è ancora provato; il primo è la vendita diretta del fondatore, sostenuta dalle guide del sito e dalla demo gratuita.**

1. **Vendita diretta** nella zona Bergamo/Brescia: liste di distributori dal Registro Imprese o da fiere di settore, email preparate come bozze e approvate da Pietro (foglio "Pipeline vendite", oggi vuoto), chiamata, prova sui loro 10 ordini veri.
2. **Partnership con chi installa i gestionali** (rivenditori Danea, TeamSystem, Zucchetti): commissione ricorrente per ogni cliente portato [ipotesi: 20% per 12 mesi, da negoziare].
3. **Ricerca su Google e nelle AI** (dalle conclusioni di `docs/seo.md`): il sito è tecnicamente in ordine (pagine statiche, dati strutturati, `llms.txt`, robots aperto ai crawler AI), ma ha solo 3 guide, sta su un sottodominio `vercel.app` e non ha profili esterni (LinkedIn, Google Business) a cui collegare l'entità. Il 7/12/2026 abbiamo corretto i dati strutturati dei prezzi, la pagina 404 e la lunghezza dei titoli delle guide. Priorità: dominio proprio, Search Console, una guida al mese su domande reali dei clienti.
4. **Demo gratuita** sul sito: il visitatore incolla un ordine e vede l'abbinamento; è il ponte verso il contatto.

Contributo all'obiettivo comune (`docs/crescita.md`): quota assegnata a Inordine **45.000 € di MRR su 100.000 €**, cioè 195 clienti a 231 €. Nel modello si raggiunge nel corso del terzo anno (fine 2029: 52.000 €).

Imbuto (tutti i numeri sono 0 o non misurati al 7/12/2026: Supabase 0 contatti, 0 demo, 0 account; Vercel Web Analytics non attivo fino a oggi; Stripe non collegato). Ipotesi di lavoro: 1.000 visite → 8% demo → 25% contatto → 60% chiamata → 30% abbonamento ≈ 3-4 clienti al mese per 1.000 visite.

## 8. Operazioni e tappe

**Conclusione: la prossima tappa non è una funzione nuova ma il primo cliente pagante; prima servono tre attivazioni che solo il fondatore può fare.**

| Quando | Tappa | Chi |
|---|---|---|
| dicembre 2026 | Chiave Anthropic e chiave Supabase in produzione; Stripe collegato; Web Analytics attivo | Pietro |
| dicembre 2026 | 10 interviste con la traccia di `docs/ux/traccia-intervista.md` | Pietro |
| gennaio 2027 | Primo pilota con un distributore vero; misura del tempo per ordine prima e dopo | Pietro |
| marzo 2027 | 5 clienti paganti; primo accordo con un rivenditore di gestionale | Pietro |
| giugno 2027 | Evento "primo ordine confermato" e calcolo del tempo di attivazione | prodotto |
| dicembre 2027 | ~38 clienti (modello) | — |

## 9. Team

**Conclusione: oggi il team è una persona; ruoli ed esperienze sono da completare.**

- Pietro Pasini, fondatore: prodotto e vendite. Esperienza rilevante: *da completare*.
- Supporto e vendite (dal 2° anno, part-time o collaboratore): *da completare* (nel modello 3.500 €/mese dal 2028, 7.000 €/mese dal 2029).
- Consulenza legale e privacy (DPA, termini): *da completare*.

## 10. Proiezioni a 3 anni

**Conclusione: con le ipotesi qui sotto Inordine è in attivo dal primo mese al netto del compenso del fondatore, perché i costi fissi sono bassissimi; il vero vincolo è quanti clienti si riescono a chiudere, non la cassa.**

### Tabella delle ipotesi (unica fonte di tutte le cifre)

| Ipotesi | Valore | Tipo e motivo |
|---|---|---|
| Inizio vendite | gennaio 2027 | ipotesi: dopo l'attivazione di Stripe e della chiave AI |
| Prezzi | Start 149, Pro 299, Su misura 590 €/mese | da `app-config.ts` e sito |
| Mix piani | 55% Start, 40% Pro, 5% Su misura | ipotesi: la maggior parte delle PMI ha meno di 300 ordini al mese |
| ARPA | 231,05 €/mese | calcolato dal mix |
| Avvio assistito | 990 €, scelto dal 20% dei nuovi clienti | ipotesi |
| Nuovi clienti 2027 | 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6 (gen-dic) | ipotesi: capacità commerciale di una persona |
| Nuovi clienti 2028 / 2029 | 9 / 14 al mese | ipotesi: un collaboratore commerciale e i primi partner |
| Abbandono mensile | 3% | ipotesi: valore prudente per software gestionale per PMI; da misurare |
| Ordini per cliente | 250 al mese | ipotesi |
| Costo AI per ordine | 0,005 € | da listino Anthropic, con margine (vedi §5) |
| Pagamenti | 1,5% + 0,25 € a incasso | ipotesi, da verificare |
| Supporto | 0,5 ore/cliente/mese a 40 €/ora | ipotesi |
| Avvio assistito | 6 ore a 40 €/ora | ipotesi |
| Costi fissi | infrastruttura 80, strumenti 50, consulenze 150 €/mese | ipotesi: piani a pagamento di hosting e database, commercialista |
| Personale | 0 nel 2027; 3.500 €/mese nel 2028; 7.000 €/mese nel 2029 | ipotesi |
| Marketing | 0 nei primi 3 mesi, poi 500 €/mese; 1.500 nel 2028; 3.000 nel 2029 | ipotesi |
| Compenso del fondatore e imposte | esclusi | da completare |

### Primo anno, mese per mese

| Mese 2027 | Nuovi | Persi | Clienti a fine mese | MRR € | Avvii assistiti € | Ricavi € | Costi variabili € | Marketing € | Costi fissi € | Risultato € | Cassa cumulata € |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| gen | 1 | 0,0 | 1,0 | 231 | 198 | 429 | 73 | 0 | 280 | 76 | 76 |
| feb | 1 | 0,0 | 2,0 | 455 | 198 | 653 | 97 | 0 | 280 | 276 | 352 |
| mar | 2 | 0,1 | 3,9 | 904 | 396 | 1.300 | 194 | 0 | 280 | 826 | 1.178 |
| apr | 2 | 0,1 | 5,8 | 1.339 | 396 | 1.735 | 241 | 500 | 280 | 714 | 1.892 |
| mag | 3 | 0,2 | 8,6 | 1.992 | 594 | 2.586 | 359 | 500 | 280 | 1.446 | 3.338 |
| giu | 3 | 0,3 | 11,4 | 2.625 | 594 | 3.219 | 428 | 500 | 280 | 2.011 | 5.350 |
| lug | 4 | 0,3 | 15,0 | 3.470 | 792 | 4.262 | 567 | 500 | 280 | 2.915 | 8.265 |
| ago | 4 | 0,5 | 18,6 | 4.291 | 792 | 5.083 | 656 | 500 | 280 | 3.647 | 11.912 |
| set | 5 | 0,6 | 23,0 | 5.317 | 990 | 6.307 | 815 | 500 | 280 | 4.713 | 16.625 |
| ott | 5 | 0,7 | 27,3 | 6.313 | 990 | 7.303 | 922 | 500 | 280 | 5.601 | 22.225 |
| nov | 6 | 0,8 | 32,5 | 7.510 | 1.188 | 8.698 | 1.099 | 500 | 280 | 6.818 | 29.044 |
| dic | 6 | 1,0 | 37,5 | 8.671 | 1.188 | 9.859 | 1.225 | 500 | 280 | 7.854 | 36.897 |

### Tre anni

| | Anno 1 (2027) | Anno 2 (2028) | Anno 3 (2029) |
|---|---:|---:|---:|
| Nuovi clienti | 42 | 108 | 168 |
| Clienti a fine anno | 38 | 118 | 225 |
| MRR a fine anno € | 8.671 | 27.237 | 51.909 |
| Ricavi € | 51.434 | 252.839 | 529.415 |
| Costi variabili (AI, pagamenti, avvio e supporto) € | 6.676 | 30.193 | 61.676 |
| Marketing € | 4.500 | 18.000 | 36.000 |
| Costi fissi (infrastruttura, strumenti, consulenze, personale dal 2° anno) € | 3.360 | 45.360 | 87.360 |
| Risultato prima del compenso del fondatore e delle imposte € | 36.897 | 159.287 | 344.381 |

### Indicatori

- Margine lordo (ricavi meno costi variabili): 87% nel 2027, 88% nel 2029.
- CAC di solo marketing: 107 € nel 2027, 214 € nel 2029. Non include il tempo commerciale del fondatore, che oggi è il costo principale.
- LTV = ARPA × margine lordo / abbandono mensile = 231 × 87% / 3% ≈ **6.700 €**. Con un abbandono del 6% sarebbe circa la metà.
- Pareggio: dal primo mese, perché il compenso del fondatore è escluso. Includendo un compenso di 3.000 €/mese, il risultato mensile diventa positivo da agosto 2027 (risultato prima del compenso 3.647 €).
- Punto più basso di cassa: 0 € (nessun investimento iniziale previsto oltre al tempo).

## 11. Fabbisogno e uso dei fondi

**Conclusione: nel 2027 non serve capitale esterno; serve tempo del fondatore e un budget di circa 4.500 € di marketing.**

| Uso | Importo 2027 | Quota |
|---|---:|---:|
| Marketing (fiere locali, inserzioni mirate, materiali) | 4.500 € | 57% |
| Infrastruttura e strumenti | 1.560 € | 20% |
| Consulenze (commercialista, privacy) | 1.800 € | 23% |
| **Totale cassa in uscita fissa** | **7.860 €** | 100% |

Se dal 2028 si vuole assumere prima del previsto, il fabbisogno è il costo del personale per 6-9 mesi (21.000-31.500 € a 3.500 €/mese).

## 12. Rischi e contromisure

| Rischio | Probabilità | Contromisura |
|---|---|---|
| Nessuno compra: il dolore non è abbastanza forte o il prezzo è alto | media | 10 interviste e 3 piloti prima di investire in marketing |
| Errori di abbinamento che fanno perdere fiducia | media | conferma umana obbligatoria, righe incerte evidenziate, memoria per cliente |
| Il fondatore non ha tempo per vendere | alta | partnership con rivenditori di gestionale; collaboratore dal 2028 |
| Un gestionale integra la stessa funzione | media | restare indipendenti dal gestionale; puntare su memoria e formati |
| Privacy e dati dei clienti | bassa-media | dati in UE, DPA, fornitore AI senza addestramento sui dati; *soggetto alle norme locali, da verificare con un consulente* |
| Costi AI che salgono | bassa | il costo per ordine è sotto 0,01 €: anche moltiplicato per 10 resta marginale |
| Sito promette più di quello che l'app fa | corretto il 7/12/2026 | allineare sempre sito, termini e `app-config.ts` |

## Appendice · Fonti
- Clientium, "Commercio all'ingrosso in Italia: imprese e fatturato", dati Registro Imprese aggiornati a luglio 2026: https://clientium.it/atlante/commercio-ingrosso/
- ISTAT, "Settori produttivi – G", 2026: https://www.istat.it/storage/settori-produttivi/2026/G.pdf
- Anthropic, prezzi API (Claude Haiku 5.5), consultato il 7/12/2026: https://platform.claude.com/docs/en/about-claude/pricing
- Parseur, prezzi: https://parseur.com/pricing
- Conexiom, Automated order entry: https://conexiom.com/automated-order-entry-software
- Dati interni: Supabase progetto `siti-vendita` (tabelle `leads`, `demo_runs`, `accounts`), 7/12/2026; foglio Google "Pipeline vendite".
