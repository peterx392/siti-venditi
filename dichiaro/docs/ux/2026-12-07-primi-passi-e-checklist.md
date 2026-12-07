# Dichiaro · UX del 7 dicembre 2026 · primi passi e checklist del fascicolo

Metodo: skill ux-ui-design. Prove: **simulazione** (uso dell'app in locale con `LOCAL_DB=1`, senza chiave AI, screenshot 1440 e 390 px in `tools/appflow.py`). Nessuna intervista reale ancora: tutto ciò che riguarda le persone è **ipotesi** finché non si fanno le interviste con `traccia-intervista.md`.

## Profili (ipotesi)
1. **Responsabile qualità / ufficio tecnico** di un distributore con 300-2.000 articoli. Riceve dai clienti la domanda "mi mandi la dichiarazione PPWR?" e deve raccogliere le schede dai fornitori. Usa il PC in ufficio, ha PDF sparsi in email e cartelle.
2. **Titolare** di un distributore piccolo (meno di 300 articoli) che personalizza scatole e nastri con il logo dei clienti. Non sa se è "fabbricante". Guarda l'app anche da telefono, tra un cliente e l'altro.
3. **Commerciale interno** che deve solo girare il link del fascicolo al cliente (piano Pro).

## Compito principale: dal primo accesso al primo fascicolo utile
Passi oggi (simulazione):
1. Accesso con codice → pagina abbonamento → Panoramica con il messaggio "Abbonamento attivo".
2. Panoramica vuota: un riquadro "Il primo fascicolo in due minuti" con "Analizza una scheda". Nessuna indicazione di cosa viene dopo.
3. Analizza una scheda: serve una scheda tecnica a portata di mano. Chi non ce l'ha sul PC si ferma qui.
4. Fascicolo: otto voci, tutte con lo stesso peso visivo, tutte "Manca" in rosso; la domanda decisiva ("c'è il tuo marchio?") è nella colonna di destra e, su mobile, **sotto** tutta la checklist (schermata lunga 3.000 px).
5. "Chiedi al fornitore" crea la richiesta; il collegamento con il cliente (link) è un'altra casella in fondo.

## Problemi in ordine di gravità
1. **Alto · Il nuovo abbonato non vede il percorso.** Prova: `dc-prima-app-0.png`, una sola azione e nessun passo successivo; dopo il primo fascicolo la Panoramica mostra KPI a zero ("Bozze da mandare 0 —") senza dire cosa fare. Effetto: il valore (richiesta al fornitore pronta, link al cliente) arriva dopo 4-5 schermate che l'utente deve scoprire da solo.
2. **Alto · Senza una scheda a portata di mano non si prova niente.** Prova: Analizza una scheda richiede un file o un testo; non c'è un esempio. (Stesso problema risolto in Inordine con il catalogo d'esempio.)
3. **Alto · La domanda sul ruolo è nascosta.** Prova: `dc-prima-m-fascicolo.png`, la casella "C'è il mio marchio" è a 2.200 px dall'inizio su mobile; il ruolo resta "Da capire". Per il PPWR il ruolo decide chi redige la dichiarazione (art. 3 e guida della Commissione C/2026/3084), quindi è la prima cosa da chiarire.
4. **Medio · La checklist non dice quanto manca.** Prova: `dc-prima-fascicolo.png`, nessun conteggio; "Manca" in rosso su sei voci su sei dà un senso di errore invece che di lista da fare; le voci già a posto hanno lo stesso peso di quelle da fare.
5. **Medio · Senza chiave AI la lettura non estrae nemmeno il codice.** Prova: il testo con "SCT-6040 Scatola americana…" diventa "ART-MXCXUH6Y · Nuovo articolo". In produzione la chiave AI non è ancora attiva.
6. **Basso · Data non aggiornata nella Panoramica.** "9 dicembre 2026: scadenza della delega" non dice che il 3 dicembre 2026 il Consiglio dei ministri ha approvato lo schema di decreto in esame preliminare.

## Wireframe a bassa fedeltà (prima del codice)

### Panoramica · primo accesso (desktop 1440)
```
┌ Panoramica ───────────────────────────────── [Analizza una scheda] ┐
│ Quanto è pronto il tuo archivio PPWR, cosa manca e chi deve rispondere │
├──────────────────────────────────────────────────────────────────────┤
│ Primi passi                                           0 di 3 fatti ▾ │
│ ▬▬▬▬  ▬▬▬▬  ▬▬▬▬                                                     │
│ ○ 01  Analizza la prima scheda tecnica                    Da fare ▴  │
│       Carica la scheda di un articolo che vendi spesso. Dichiaro…    │
│       [Analizza una scheda]  [Prova con una scheda d'esempio]        │
│ ○ 02  Chiarisci il tuo ruolo sull'articolo               Da fare ▾  │
│ ○ 03  Prepara la richiesta al fornitore                  Da fare ▾  │
│ (○ 04 Condividi il fascicolo con un cliente — solo piano Pro)        │
└──────────────────────────────────────────────────────────────────────┘
```
Mobile 390: stessa card a tutta larghezza, numeri nascosti, pulsanti a tutta larghezza (min 44 px).
Stati: vuoto = guida aperta sul passo 1; caricamento = nessuno (pagina server); errore = non applicabile (i passi si calcolano dai dati); completato = la guida sparisce e restano KPI e "Da completare per primi".

### Fascicolo · checklist (desktop e mobile)
```
┌ Checklist PPWR                        [Aggiungi un documento] [Chiedi al fornitore] ┐
│ 1 di 6 voci a posto · 4 da chiedere · 1 da verificare                    │
│ ┌ Prima una domanda ─────────────────────────────────────────────────┐ │
│ │ Sull'imballaggio c'è il tuo marchio o quello di un tuo cliente?     │ │
│ │ Chi fa fabbricare con il proprio nome o marchio è il fabbricante…    │ │
│ │ [Sì, c'è un marchio]  [No, lo vendo com'è]                          │ │
│ └──────────────────────────────────────────────────────────────────────┘ │
│ Dichiarazione UE di conformità ……………………………………………  [Da chiedere ▾]  │  ← etichetta kraft
│ Documentazione tecnica ……………………………………………………  [Da verificare ▾]│  ← etichetta ambra
│ Componenti e materiali completi …………………………………… Presente ▾      │  ← testo semplice
│ PFAS (contatto con alimenti) ………………………………………… Non serve      │  ← grigio, non attivo
```
Stati: la domanda sparisce quando il ruolo è scelto; il conteggio si aggiorna a ogni cambio; errore di salvataggio = messaggio sopra la checklist (già presente).

## Decisioni di design (UI)
- Un elemento dominante per schermata: in Panoramica la guida "Primi passi" finché non è completa; nel Fascicolo la checklist, con la domanda sul ruolo in cima solo quando serve.
- Colore solo dove serve un'azione (meccanismo GOV.UK task list): "Da chiedere" in kraft (`--accent` su `--accent-soft`), "Da verificare" in ambra (`--warn` su `--warn-soft`), "Presente" in testo semplice, "Non serve" grigio. Il rosso (`--err`) resta per gli errori veri.
- Contrasto (calcolato con la formula WCAG 2.1, colori semitrasparenti fusi sulla superficie): `--accent` #9a4a1c su `--surface` #fffdf9 = 6,13:1; `--accent-ink` #8a4219 su `--accent-soft` = 6,31:1; `--warn` #855b06 su `--warn-soft` = 5,14:1 e su superficie 5,91:1 ("Da fare"); `--ok` #3f6b2d su superficie 6,17:1 ("Fatto"); `--fg-muted` 7,46:1; `--fg-subtle` ("Non serve") 6,01:1. Tutti sopra 4,5:1 (AA testo normale).
- Aree cliccabili: pulsanti della domanda e selettori di stato alti almeno 44 px su mobile.
- Focus visibile: contorno 2 px `--accent` (stile esistente di `.btn` e `.setup-toggle`).
- Solo token del sistema di Dichiaro (carta calda, inchiostro, kraft, Fraunces per i titoli).

## Cosa misurare
- Tempo tra abbonamento e primo fascicolo con almeno una voce "Presente" (quando ci saranno abbonati: `dc_articles.updated_at` − `accounts.created_at`).
- Quota di articoli con ruolo ancora "Da capire" dopo 7 giorni (obiettivo: sotto il 20%).
