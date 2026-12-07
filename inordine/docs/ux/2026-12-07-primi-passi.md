# UX · 7 dicembre 2026 · Dal nuovo abbonato al primo ordine confermato

Fonti: `docs/prodotto.md`, `design-team/01-brief.md`, codice dell'app, **simulazione** in locale (`LOCAL_DB=1`, senza chiave AI: le righe sono abbinate con il metodo di riserva "parole simili", quindi la qualità dell'abbinamento non è rappresentativa). Nessuna intervista con utenti reali: tutto quello che riguarda le persone è **ipotesi**. Dati d'uso reali: nessuno (0 account, 0 ordini su Supabase al 7/12/2026).

## Profili (ipotesi, dal brief)
1. **Titolare di un distributore di forniture industriali (10-30 addetti, Bergamo/Brescia)**: si abbona dopo la demo, vuole vedere in 10 minuti se "funziona sui miei ordini". Non ha il listino in CSV a portata di mano: lo esporta l'impiegata o il rivenditore del gestionale.
2. **Responsabile dell'ufficio ordini**: ricopia 20-60 ordini al giorno; userà l'app ogni giorno; teme gli errori di codice e di unità di misura.
3. **Impiegata nuova**: non conosce le abitudini dei clienti; la memoria per cliente è per lei.

## Percorso del compito principale (prima delle modifiche)
| # | Passo | Cosa vede | Problema |
|---|---|---|---|
| 1 | Accesso e abbonamento | Panoramica con "Primo passo: carica il catalogo" e, in alto, "Nuovo ordine" | Due azioni primarie in concorrenza |
| 2 | Clic su "Nuovo ordine" (il pulsante più in vista) | "Manca il catalogo. Caricalo una volta, poi torna qui" | Vicolo cieco: senza CSV non si prosegue |
| 3 | Catalogo | Importa da CSV | Serve esportare il listino dal gestionale: per il profilo 1 è un'attività rimandata a un altro giorno |
| 4 | Nuovo ordine → Leggi | Bozza di revisione | (ok) |
| 5 | Revisione | Tabella più larga del riquadro a 1440 px: la colonna Unità è tagliata ("confezio…") | Rallenta il controllo dell'unità, che è uno degli errori più costosi |
| 6 | Conferma ed export | — | Nessun segnale che sia il "traguardo" del primo giorno |

Clic dal primo accesso al primo ordine confermato (percorso ideale, con CSV pronto): ~8 clic + 1 file da preparare fuori dall'app. Senza CSV: **non si arriva**.

## Problemi in ordine di gravità
1. **Blocca il compito**: senza un CSV del catalogo il nuovo abbonato non vede mai un ordine letto (simulazione, passi 2-3). Prova: codice di `NewOrder.tsx` e della Panoramica; nessuna alternativa offerta.
2. **Rallenta**: nessuna guida su cosa viene dopo il catalogo (passi 4-6); l'avviso di benvenuto è una sola frase. Prova: screenshot `io-b-panoramica-vuota.png`.
3. **Rallenta**: colonna Unità tagliata nella revisione a 1440 px. Prova: screenshot `io-b-revisione.png`.
4. **Fastidio**: sotto un codice senza descrizione compare "—", che non spiega il caso (codice scritto a mano non presente in catalogo).

## Wireframe (bassa fedeltà, testi veri)

Desktop, Panoramica di un nuovo abbonato:
```
┌──────────────────────────────────────────────────────────────┐
│ Panoramica                                      [Nuovo ordine]│
│ Abbonamento attivo. I primi passi qui sotto ti portano al     │
│ primo ordine confermato.                                      │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Primi passi                                          [^] │ │
│ │ 0 di 3 passi completati                                  │ │
│ │ ▬▬▬▬▬▬▬▬ ░░░░░░░░ ░░░░░░░░                               │ │
│ │ ○ 01 Carica il tuo catalogo                 Da fare  [v] │ │
│ │      Esporta il listino in CSV… Non ce l'hai? esempio.   │ │
│ │      [Carica il CSV]  Prova con il catalogo d'esempio    │ │
│ │ ○ 02 Leggi il primo ordine                  Da fare  [>] │ │
│ │ ○ 03 Controlla, conferma ed esporta         Da fare  [>] │ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```
Mobile (390 px): stessa sequenza in una colonna, numeri di riga nascosti, pulsanti a tutta larghezza (altezza ≥ 44 px).

Stati: vuoto (0 di 3, primo passo aperto) · caricamento ("Carico l'esempio…" sul pulsante, disabilitato) · errore (messaggio sotto il pulsante, `role="alert"`, per esempio catalogo non vuoto) · successo (il passo diventa "Fatto", si apre il successivo; con 3 di 3 la guida sparisce e restano i KPI).

Cosa capire in 3 secondi: "ho 3 cose da fare, la prossima è questa". Azione principale: quella del primo passo da fare.

## Decisioni e problema risolto
| Decisione | Problema |
|---|---|
| Guida "Primi passi" con passi segnati dai dati (pattern Shopify) | 2 |
| Catalogo d'esempio caricabile con un clic, solo su catalogo vuoto; ordine d'esempio precompilato (`?esempio=1`) (pattern Carbon, "starter content") | 1 |
| "Nuovo ordine" senza catalogo offre le due strade invece del vicolo cieco | 1 |
| Larghezze di colonna esplicite nella revisione (pattern Primer) | 3 |
| Testo al posto di "—" sotto il codice | 4 |
| Sito: elenchi dei piani allineati a quello che l'app fa davvero (tolti "3 caselle e WhatsApp", "integrazione API", "report mensile", "1 casella" sul piano Start) | Fiducia: il sito prometteva funzioni assenti |

Contrasto (calcolato, WCAG AA): "Da fare" `#7a4f05` su `#fffefa` 7,06:1 · "Fatto" `#1d6b45` 6,42:1 · numeri di riga `#5d6663` 5,87:1 · testo bianco su petrolio 6,10:1 · segmento pieno della barra `#0f6e66` 6,04:1 (≥ 3:1). Focus visibile sulle righe (`outline` 2 px petrolio), aree cliccabili di 52 px di altezza, `prefers-reduced-motion` rispettato.

## Dopo (simulazione)
Primo accesso → "Prova con il catalogo d'esempio" → "Usa l'ordine d'esempio" → "Leggi l'ordine" → "Conferma ordine": **4 clic, nessun file da preparare**, nessun errore in console. Screenshot `io-a-*.png` (desktop 1440 e mobile 390).

## Da verificare con utenti veri
- Il catalogo d'esempio aiuta o confonde chi poi deve caricare il proprio? (Misura: quanti account passano da catalogo d'esempio a catalogo proprio entro 7 giorni.)
- Quanto tempo passa davvero tra abbonamento e primo ordine confermato (oggi non misurato: serve un evento "primo ordine confermato").
- Traccia in `traccia-intervista.md`.
