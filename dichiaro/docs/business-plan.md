# Dichiaro Business Plan

Versione del 7 dicembre 2026 · documento interno per le decisioni del fondatore · cifre in euro, IVA esclusa.

Legenda: **[misurato]** dato osservato con la fonte; **[fonte]** dato esterno con fonte e anno; **[ipotesi]** stima nostra, con il motivo. Nessuna cifra di questo documento è una promessa di risultato. Dichiaro organizza e verifica documenti: non certifica la conformità degli imballaggi.

## 1. Sintesi

**In una frase: Dichiaro ha un prodotto funzionante e una scadenza normativa vera dalla sua parte, ma si rivolge ai distributori, che per la legge hanno obblighi più leggeri dei fabbricanti; prima di investire bisogna misurare se il loro problema è abbastanza doloroso da pagarlo.**

- **Cosa.** Un'app web che tiene un fascicolo per ogni articolo di imballaggio: legge con l'AI le schede tecniche e le dichiarazioni dei fornitori, mostra la checklist del Regolamento (UE) 2025/40 (PPWR) con i riferimenti agli articoli, prepara le richieste ai fornitori, tiene il conto delle risposte e dà ai clienti un link in sola lettura al fascicolo.
- **Per chi.** Distributori e grossisti italiani di imballaggi (scatole, nastri, film, buste, packaging alimentare), soprattutto quelli che vendono articoli personalizzati con il marchio dei clienti. In secondo piano: piccoli trasformatori e marchi che fanno fabbricare con il proprio nome.
- **Perché noi.** Prodotto in italiano, prezzi pubblici, prova gratuita su una scheda vera, regole citate con articolo e fonte, link per i clienti incluso nel piano Pro. Non c'è ancora un vantaggio difendibile dimostrato (vedi §6 e i punti deboli).
- **Quanto serve.** Nessun capitale esterno nel 2027 nello scenario di base: costi fissi di circa 420 € al mese più il tempo del fondatore; il punto più basso di cassa è −513 € (febbraio 2027).
- **Cosa ci si può aspettare.** Con le ipotesi della §10: 26 clienti e circa 5.900 € di MRR a fine 2027, 147 clienti e circa 33.600 € di MRR a fine 2029. Sono proiezioni da ipotesi non ancora misurate.

## 2. Problema e opportunità

**Conclusione: la scadenza è reale (12 agosto 2026), ma per un distributore senza marchio proprio l'obbligo di legge è soprattutto passare i documenti del fabbricante ai clienti; il dolore va misurato con interviste.**

- Dal 12 agosto 2026 il PPWR si applica in tutta l'UE: il fabbricante redige documentazione tecnica (All. VII) e dichiarazione UE di conformità (art. 39, All. VIII) per ogni tipo di imballaggio, da conservare 5 anni (monouso) o 10 anni (riutilizzabili). [fonte: Assolombarda, Desk PPWR, aggiornato al 31/07/2026]
- Chi fa fabbricare o mette a disposizione un imballaggio con il proprio nome o marchio è considerato fabbricante; il distributore senza marchio proprio non redige la dichiarazione ma deve garantire che stoccaggio e trasporto non compromettano la conformità. [fonte: Commissione UE, comunicazione C/2026/3084, GUUE 10/06/2026; nota CONAI aggiornata al 9/07/2026]
- Il 3/12/2026 il Consiglio dei ministri ha approvato in esame preliminare lo schema di decreto italiano: sistema sanzionatorio, Ministero dell'Ambiente autorità competente, banca dati nazionale degli imballaggi, obblighi di responsabilità estesa solo sui produttori (non su commercianti e distributori). Importi non pubblicati. [fonte: Certifico, 4/12/2026; ANCE, comunicato CdM n. 201]
- Il problema quotidiano che Dichiaro ipotizza per il distributore: i clienti chiedono "mandami la dichiarazione", le schede dei fornitori sono PDF diversi sparsi in email, i solleciti si perdono. [ipotesi, da `docs/prodotto.md`, brainstorming con un ufficio qualità; mai misurato su un cliente]
- Opportunità più forte del previsto: molti distributori personalizzano scatole, nastri e shopper con il logo del cliente (verificato sui siti di 6 distributori il 7/12/2026), e su quegli articoli la domanda "chi è il fabbricante" è concreta. [fonte: siti aziendali letti il 7/12/2026]

## 3. Prodotto

**Conclusione: il flusso dalla scheda del fornitore al fascicolo con richiesta pronta funziona; da questo giro il nuovo abbonato ha una guida "Primi passi" e può provare con una scheda d'esempio.**

| Funzione | Stato (codice al 7/12/2026) |
|---|---|
| Fascicolo per articolo con checklist PPWR (8 voci con riferimento all'articolo) | presente (`lib/fascicolo.ts`) |
| Lettura AI di schede, dichiarazioni e certificati (PDF, foto, testo) con Claude Sonnet 5.5 | presente; in produzione **non attiva** finché manca `ANTHROPIC_API_KEY` |
| Senza AI: fascicolo con codice, nome e fornitore ricavati dal testo, voci da compilare a mano | migliorato il 7/12/2026 |
| Domanda sul ruolo (marchio proprio sì/no) e calcolo delle voci che servono | presente; spostata in cima al fascicolo il 7/12/2026 |
| Richieste ai fornitori con bozza scritta dall'AI, stato e solleciti | presente (l'email la manda l'utente) |
| Link pubblico del fascicolo per i clienti, revocabile | presente (piano Pro) |
| Panoramica con completezza, articoli con vuoti, richieste in ritardo, date normative | presente; "Primi passi" aggiunti il 7/12/2026 |
| Portale fornitori con caricamento senza login, invio automatico dei solleciti | **assente** |

Cosa non fa, per scelta: non certifica la conformità, non firma dichiarazioni, non sostituisce un consulente.

## 4. Mercato

**Conclusione: il mercato dei distributori italiani vale circa 8,7 milioni di euro l'anno ai nostri prezzi, ma il numero di aziende viene da una stima indiretta e va contato con il Registro Imprese.**

Dati di partenza:
- Filiera italiana del packaging: **13.661 imprese**; ripartizione per anello Trasformazione 65,8%, Distribuzione 23,3%, Supporto 10,9%. [fonte: Osservatori di Filiera, "La Filiera Packaging", 4ª edizione, febbraio 2026; percentuali lette da un grafico, attribuzione da verificare sull'originale]
- Consorziati CONAI produttori di imballaggi al 31/12/2023: **7.791**; utilizzatori: 673.601 (di cui commercio 384.046, che include tutto il commercio). [fonte: CONAI, Bilancio 2023]
- Valore del settore imballaggi in Italia nel 2024: 37.961 milioni di euro di fatturato. [fonte: Istituto Italiano Imballaggio, ottobre 2025]
- Codice ATECO 2025 dei grossisti di imballaggi: 46.86.30 "Commercio all'ingrosso di articoli per imballaggio". Numero di imprese: **non trovato** in fonti pubbliche gratuite.

| Livello (definizione) | Calcolo | Aziende | Valore annuo |
|---|---|---:|---:|
| TAM: trasformatori e distributori di imballaggi in Italia | 13.661 × (65,8% + 23,3%) | 12.172 | 33,4 M€ |
| SAM: distributori di imballaggi (posizionamento attuale) | 13.661 × 23,3% | 3.183 | 8,7 M€ |
| SOM a 3 anni: clienti del modello a fine 2029 (§10) | dal basso, dalla capacità commerciale | 147 | 0,40 M€ (MRR 33.624 × 12) |

Valore annuo = aziende × ricavo medio per cliente (229 €/mese, §5) × 12. Il SOM richiede il 4,6% dei distributori stimati: quota alta per un prodotto senza clienti, da verificare con l'imbuto reale (vedi `docs/crescita.md`). Gli utilizzatori che appongono il proprio marchio (centinaia di migliaia di aziende secondo CONAI) sono un mercato possibile ma diverso, non incluso.

Segmenti: (a) distributori che personalizzano con il logo del cliente: più bisogno, perché aiutano clienti che diventano fabbricanti; (b) grandi cataloghi (oltre 1.000 articoli): più lavoro di raccolta schede, piano Pro; (c) distributori di packaging alimentare: voci aggiuntive (PFAS, sostanze).

## 5. Modello di business

**Conclusione: abbonamento mensile con due piani per numero di articoli più un servizio una tantum; il costo AI è trascurabile rispetto al prezzo.**

| Offerta | Prezzo (IVA esclusa) | Limiti (da `lib/app-config.ts` e `lib/site.ts`) |
|---|---:|---|
| Distributore | 149 €/mese | 300 articoli, 150 schede analizzate al mese |
| Distributore Pro | 349 €/mese | 2.000 articoli, 600 schede al mese, link per i clienti |
| Check PPWR | 290 € una tantum | fino a 15 tipi di imballaggio, verifica del ruolo, checklist, bozze di richiesta (servizio su contatto) |

- Ricavo medio per cliente (ARPA): 60% Distributore e 40% Pro = **229 €/mese**. [ipotesi: i grandi cataloghi sono meno numerosi]
- Costo AI per scheda analizzata: circa 8.000 token in ingresso e 1.500 in uscita con Claude Sonnet 5.5 (2 $ e 10 $ per milione di token) ≈ 0,03 $, arrotondato a **0,04 €** per includere il tokenizer più generoso dei modelli recenti e le immagini. Con 100 schede al mese un cliente costa circa 4 € di AI. [fonte prezzi: Anthropic, pagina prezzi ufficiale, 7/12/2026; consumo: ipotesi]
- Pagamenti con Stripe: 1,5% + 0,25 € a incasso. [ipotesi, da verificare sul contratto Stripe]
- Il Check PPWR è un ingresso a basso rischio per chi non è pronto all'abbonamento; costa circa 4 ore di lavoro del fondatore. [ipotesi]

## 6. Concorrenza

**Conclusione: esistono già software PPWR con prezzi d'ingresso più bassi; Dichiaro costa meno per articolo sui cataloghi grandi ma oggi non ha un vantaggio difendibile dimostrato.**

| Prodotto (sito letto il 7/12/2026) | A chi si rivolge | Prezzo pubblico | Differenze verificabili rispetto a Dichiaro |
|---|---|---|---|
| PPWR Connect (ColorLoop) | importatori e distributori; dichiara oltre 90 aziende clienti | 29 €/mese (30 SKU), 99 € (150), 299 € (500), Enterprise su misura; −20% annuale | ingresso molto più basso; DoC, fascicolo, EPR, passaporto digitale; link per i clienti non menzionato |
| DPP-Tool | fabbricanti, private label | da 0 a 399 €/mese; Pro 79 € per 5.000 prodotti | generatore di dichiarazioni a modello; prezzi molto bassi |
| H2 Compliance SimpliDoC | produttori, brand owner | 49 €/mese fino a 200 DoC; 245 € fino a 1.000; 799 € fino a 10.000 | centrato sulla redazione della dichiarazione, non sul distributore |
| PPWR Copilot (Regno Unito) | piccoli marchi, distributori | £49 / £199 / £499 al mese; revisione una tantum £545 | paragone utile per il Check PPWR (290 €) |
| PackIntelX, osapiens, Assent, Sphera, Recyda | aziende medio-grandi | su preventivo | portali fornitori ed EPR per grandi volumi |
| Strumenti gratuiti: autovalutazione MASE, materiali CONAI, PPWR Check Pro | tutti | gratis | sostituti per chi vuole solo orientarsi |

Costo per articolo a parità di catalogo: Dichiaro 149 € per 300 articoli (0,50 €/articolo) e 349 € per 2.000 (0,17 €/articolo); PPWR Connect 99 € per 150 (0,66 €) e 299 € per 500 (0,60 €). Vantaggio non dimostrato: non abbiamo clienti, né dati sulla precisione della lettura, né integrazioni. È un problema aperto.

## 7. Acquisizione clienti (go-to-market)

**Conclusione: i primi 10 clienti arriveranno da contatti diretti approvati da Pietro; il sito e le guide oggi non portano traffico misurabile.**

- **Contatti uno a uno (esperimento E2, avviato il 7/12/2026).** 6 distributori scelti per un fatto letto sul loro sito, bozze in Gmail e righe nel foglio "Pipeline vendite" da approvare. Offerta: prova sui loro 10 articoli più venduti, poi chiamata di 15 minuti. Da inviare solo con la chiave AI attiva e dopo la verifica della base giuridica dell'email commerciale. [ipotesi di risposta: 1 su 6]
- **SEO e risposte delle AI (da `docs/seo.md`).** Pagine statiche, robots aperto ai crawler AI, `llms.txt`, dati strutturati corretti. Punti deboli: nessun dato di traffico (Web Analytics da attivare, Search Console da verificare), dominio `vercel.app`, solo 3 guide, nessun autore o revisore con nome su un tema normativo. Il 7/12/2026 le pagine sono state aggiornate con lo schema di decreto del 3/12/2026.
- **Partnership da proporre.** Consulenti ambientali e del packaging (portano clienti che devono mettere in ordine i documenti), associazioni territoriali con desk PPWR, software house di gestionali per il commercio all'ingrosso. Nessuna partnership esiste oggi.
- **Contributo all'obiettivo complessivo.** In `docs/crescita.md` a Dichiaro è assegnata una quota di 30.000 € di MRR, cioè 131 clienti a 229 €. Il modello della §10 la raggiunge nel corso del 2029 solo se le ipotesi di acquisizione reggono.

## 8. Operazioni e tappe

**Conclusione: le prossime tappe dipendono da azioni del fondatore più che dal codice.**

| Quando | Tappa | Chi |
|---|---|---|
| dicembre 2026 | chiave AI e Stripe attivi in produzione; Web Analytics e Search Console | Pietro |
| dicembre 2026 | invio delle 6 email approvate; 10 interviste con `docs/ux/traccia-intervista.md` | Pietro |
| gennaio 2027 | 3 prove su 10 schede reali; misura della precisione della lettura | Pietro + prodotto |
| febbraio 2027 | primo cliente pagante; prima revisione normativa firmata da un consulente | Pietro |
| marzo 2027 | decisione: continuare sui distributori o spostarsi sui piccoli fabbricanti/marchi (in base a interviste e imbuto) | Pietro |
| 2027 | portale fornitori con caricamento senza login; solleciti automatici approvati | prodotto |

## 9. Team

**Conclusione: un solo fondatore, con il prodotto costruito; mancano competenze normative interne e tempo commerciale.**

- Pietro Pasini, fondatore: prodotto, vendite e amministrazione. Esperienza nel settore: *da completare*.
- Revisore normativo (consulente ambientale o del packaging): *da trovare*; previsto a 200 €/mese nel modello.
- Collaboratore commerciale condiviso con gli altri prodotti: dal 2028 (§10).

## 10. Proiezioni a 3 anni

**Conclusione: con le ipotesi sotto Dichiaro è in attivo dal terzo mese al netto del compenso del fondatore; il vincolo vero è quanti distributori si riescono a convincere, non la cassa.**

### Tabella delle ipotesi (unica fonte di tutte le cifre)

| Ipotesi | Valore | Tipo e motivo |
|---|---|---|
| Inizio vendite | gennaio 2027, primo cliente a febbraio | ipotesi: dopo chiave AI e Stripe |
| Prezzi | Distributore 149, Pro 349 €/mese; Check PPWR 290 € | da `app-config.ts` e sito |
| Mix piani | 60% Distributore, 40% Pro | ipotesi |
| ARPA | 229 €/mese | calcolato dal mix |
| Nuovi clienti 2027 | 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4 (gen-dic) | ipotesi: vendita diretta di una persona, con la scadenza normativa come leva |
| Nuovi clienti 2028 / 2029 | 6 / 9 al mese | ipotesi: collaboratore commerciale e primi partner |
| Abbandono mensile | 3% | ipotesi prudente per software gestionale per PMI; da misurare |
| Check PPWR venduti | 2027: 0, poi 1, 1, poi 2 al mese; 2028: 3/mese; 2029: 4/mese | ipotesi |
| Ore per Check PPWR | 4 ore a 40 €/ora | ipotesi |
| Schede analizzate per cliente | 100 al mese a 0,04 € | ipotesi su consumo; prezzo da listino Anthropic (§5) |
| Pagamenti | 1,5% + 0,25 € a incasso | ipotesi |
| Supporto | 0,5 ore/cliente/mese a 40 €/ora | ipotesi |
| Costi fissi | infrastruttura 40, strumenti 30, consulenze 150, revisione normativa 200 €/mese | ipotesi: quota di hosting e database condivisi con gli altri prodotti, commercialista, consulente ambientale |
| Personale | 0 nel 2027; 1.750 €/mese nel 2028; 3.500 €/mese nel 2029 | ipotesi: metà e poi un collaboratore intero |
| Marketing | 0 nei primi 3 mesi, poi 300 €/mese; 1.000 nel 2028; 2.000 nel 2029 | ipotesi |
| Compenso del fondatore e imposte | esclusi | da completare |

### Primo anno, mese per mese

| Mese 2027 | Nuovi | Persi | Clienti a fine mese | MRR € | Check PPWR € | Ricavi € | Costi variabili € | Marketing € | Costi fissi € | Risultato € | Cassa cumulata € |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| gen | 0 | 0,0 | 0,0 | 0 | 0 | 0 | 0 | 0 | 420 | -420 | -420 |
| feb | 1 | 0,0 | 1,0 | 229 | 290 | 519 | 192 | 0 | 420 | -93 | -513 |
| mar | 1 | 0,0 | 2,0 | 451 | 290 | 741 | 219 | 0 | 420 | 102 | -411 |
| apr | 2 | 0,1 | 3,9 | 896 | 580 | 1.476 | 437 | 300 | 420 | 318 | -93 |
| mag | 2 | 0,1 | 5,8 | 1.327 | 580 | 1.907 | 490 | 300 | 420 | 697 | 604 |
| giu | 2 | 0,2 | 7,6 | 1.745 | 580 | 2.325 | 540 | 300 | 420 | 1.065 | 1.669 |
| lug | 3 | 0,2 | 10,4 | 2.380 | 580 | 2.960 | 617 | 300 | 420 | 1.623 | 3.291 |
| ago | 3 | 0,3 | 13,1 | 2.995 | 580 | 3.575 | 691 | 300 | 420 | 2.164 | 5.455 |
| set | 3 | 0,4 | 15,7 | 3.592 | 580 | 4.172 | 763 | 300 | 420 | 2.689 | 8.144 |
| ott | 4 | 0,5 | 19,2 | 4.401 | 580 | 4.981 | 861 | 300 | 420 | 3.399 | 11.544 |
| nov | 4 | 0,6 | 22,6 | 5.185 | 580 | 5.765 | 956 | 300 | 420 | 4.089 | 15.632 |
| dic | 4 | 0,7 | 26,0 | 5.945 | 580 | 6.525 | 1.048 | 300 | 420 | 4.757 | 20.389 |

### Tre anni

| | Anno 1 (2027) | Anno 2 (2028) | Anno 3 (2029) |
|---|---:|---:|---:|
| Nuovi clienti | 29 | 72 | 108 |
| Clienti a fine anno | 26 | 79 | 147 |
| MRR a fine anno € | 5.945 | 18.147 | 33.624 |
| Ricavi € (abbonamenti + Check PPWR) | 34.945 | 165.512 | 337.890 |
| di cui Check PPWR € | 5.800 | 10.440 | 13.920 |
| Costi variabili (AI, pagamenti, supporto, Check) € | 6.815 | 24.673 | 47.067 |
| Marketing € | 2.700 | 12.000 | 24.000 |
| Costi fissi (infrastruttura, strumenti, consulenze, revisione normativa, personale) € | 5.040 | 26.040 | 47.040 |
| Risultato prima del compenso del fondatore e delle imposte € | 20.389 | 102.799 | 219.783 |

### Indicatori

- Margine lordo (ricavi meno costi variabili): 80% nel 2027, 86% nel 2029 (pesa il supporto, non l'AI).
- CAC di solo marketing: 93 € nel 2027, 222 € nel 2029. Non include il tempo commerciale del fondatore, che oggi è il costo principale.
- LTV = ARPA × margine lordo / abbandono mensile = 229 × 85% / 3% ≈ **6.500 €**. Con un abbandono del 6% sarebbe circa la metà.
- Pareggio: dal marzo 2027 al netto del compenso del fondatore. Con un compenso di 3.000 €/mese il risultato mensile supera il compenso da ottobre 2027.
- Punto più basso di cassa: **−513 €** a febbraio 2027.

## 11. Fabbisogno e uso dei fondi

**Conclusione: nel 2027 non serve capitale esterno; serve tempo del fondatore e circa 7.700 € di spese fisse e marketing.**

| Uso | Importo 2027 | Quota |
|---|---:|---:|
| Revisione normativa (consulente) | 2.400 € | 31% |
| Marketing (materiali, eventi locali, inserzioni mirate) | 2.700 € | 35% |
| Consulenze (commercialista, privacy) | 1.800 € | 23% |
| Infrastruttura e strumenti | 840 € | 11% |
| **Totale** | **7.740 €** | 100% |

## 12. Rischi e contromisure

| Rischio | Probabilità | Contromisura |
|---|---|---|
| I distributori senza marchio proprio non sentono l'obbligo (non firmano la dichiarazione, EPR solo sui produttori) | alta | interviste prima di investire; messaggio centrato su richieste dei clienti e articoli personalizzati; valutare i piccoli fabbricanti come segmento |
| Concorrenti con prezzo d'ingresso più basso (29-99 €/mese) | alta | valutare un piano d'ingresso come esperimento registrato; puntare su link per i clienti e richieste ai fornitori |
| Errori di lettura o riferimenti normativi superati | media | stato "Da verificare", fonti citate, revisione normativa periodica, data "verificato al" |
| Sembrare una certificazione | media | testi che dicono sempre "organizza, non certifica"; termini di servizio; *soggetto alle norme locali, da verificare con un legale* |
| Il fondatore non ha tempo per vendere tre prodotti | alta | scegliere a marzo 2027 su quale prodotto concentrarsi in base all'imbuto |
| Atti delegati e decreto italiano cambiano le regole | media | registro delle date, aggiornamento delle guide, area novità |
| Email commerciali a freddo senza base giuridica | media | invio solo dopo verifica (art. 130 Codice privacy), opt-out in ogni email, nessun invio automatico |

## Appendice · Fonti
- Assolombarda, Desk PPWR, scadenze per le imprese (aggiornato al 31/07/2026): https://www.assolombarda.it/desk/desk-ppwr/scadenze-per-le-imprese
- Commissione UE, comunicazione C/2026/3084 (GUUE 10/06/2026): https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng
- Nota informativa CONAI sulla dichiarazione di conformità (9/07/2026): https://www.assolombarda.it/servizi/ambiente/documenti/nota-informativa-conai-dichiarazione-di-conformita-ue
- Certifico, schema di decreto di adeguamento (4/12/2026): https://certifico.com/ambiente/legislazione-ambiente/imballaggi-schema-di-decreto-di-adeguamento-alle-nuove-regole-ue
- ANCE, Consiglio dei ministri n. 201 del 3/12/2026: https://ance.it/2026/12/consiglio-dei-ministri-n-201-del-3-dicembre-2026/
- Osservatori di Filiera, "La Filiera Packaging", 4ª edizione (febbraio 2026): https://www.confindustriaemilia.it/flex/files/1/2/2/D.151dcb3bd9d43f94db61/Packaging_4___Osservatorio.pdf
- CONAI, Bilancio e relazione sulla gestione 2023: https://www.conai.org/download/bilancio-e-relazione-sulla-gestione-2023-2
- Istituto Italiano Imballaggio, dati 2024 (via Packmedia): https://packmedia.net/index.php/node/11781
- Codice ATECO 46.86.30: https://codiceateco.it/categoria/commercio-allingrosso-di-articoli-per-imballaggio
- Istat, Imprese e ICT, anno 2025: https://www.istat.it/comunicato-stampa/imprese-e-ict-anno-2025/
- Anthropic, prezzi API (7/12/2026): https://platform.claude.com/docs/en/about-claude/pricing
- PPWR Connect: https://ppwrconnect.com/it/ppwr-software e https://ppwrconnect.com/ro/pricing · DPP-Tool: https://dpp-tool.com/it/pricing/ · H2 Compliance: https://h2compliance.com/ppwr-declaration-of-conformity-software/ · PPWR Copilot: https://ppwrcopilot.com/pricing · PackIntelX: https://packintelx.com/it/regolamento-ppwr/
- Dati interni: Supabase progetto `siti-vendita` (tabelle `leads`, `demo_runs`, `accounts`), 7/12/2026: 0 demo, 0 contatti, 0 account per Dichiaro; foglio Google "Pipeline vendite".
