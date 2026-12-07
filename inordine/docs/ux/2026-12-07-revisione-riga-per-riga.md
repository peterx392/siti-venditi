# UX · 7 dicembre 2026 (sera) · Revisione dell'ordine riga per riga

Fonti: codice di `components/app/OrderReview.tsx` e `lib/orders.ts`, **simulazione** in locale (`LOCAL_DB=1`, senza chiave AI: l'ordine d'esempio viene letto con il metodo di riserva, lo stesso che entra in gioco in produzione quando la chiamata AI non risponde). Nessun utente reale: tutto ciò che riguarda le persone è **ipotesi**. Dati d'uso: 0 account, 0 ordini (Supabase, 7/12/2026).

## Profili (ipotesi, come nella nota "primi passi")
1. **Responsabile dell'ufficio ordini**: controlla 20-60 ordini al giorno; vuole sapere quante righe restano e passare alla prossima senza cercarla.
2. **Titolare che prova il prodotto**: giudica in pochi minuti se "si può fidare" della lettura; deve vedere da dove viene ogni riga.
3. **Impiegata nuova**: non conosce i clienti; il testo originale accanto alla riga è il suo riferimento.

## Percorso (prima delle modifiche, simulazione con l'ordine d'esempio)
| # | Passo | Cosa vede | Problema |
|---|---|---|---|
| 1 | Apre l'ordine letto | Avviso "8 righe da controllare: sono evidenziate" e 8 righe tutte gialle | Tutto evidenziato = niente evidenziato; non c'è un punto da cui partire |
| 2 | Legge la prima riga | "Oggetto: ordine sett. 50 - urgente per venerdì" abbinata a un nastro da 50 rotoli | Riga che non è un articolo (intestazione dell'email) |
| 3 | Scorre | L'ultima riga è "Consegna entro venerdì 13…", abbinata a un nastro da 13 rotoli | Seconda riga spazzatura; il campo Consegna a destra è vuoto |
| 4 | Guarda a destra | Riferimento "ostro" (da "Rif. nostro ordine 2026/1184") | Dato sbagliato in un campo che finisce nell'export |
| 5 | Controlla una riga giusta | Il codice è corretto ma la riga resta "Da controllare" | Nessun modo di dire "va bene" senza riscrivere il codice: il contatore non scende mai |
| 6 | Confronta con l'email | Il testo originale è in fondo alla colonna destra, sotto il modulo; nessun legame con la riga | Deve cercare la frase a occhio, scorrendo su e giù |
| 7 | Unità | "confezior" tagliata nel campo a 1440 px | Unità di misura illeggibile, uno degli errori più costosi |

## Problemi in ordine di gravità
1. **Blocca/porta all'errore** · righe che non sono articoli (intestazione, consegna) e riferimento sbagliato quando l'ordine è letto senza AI (passi 2-4). Prova: simulazione, 2 righe su 8 non erano articoli; riferimento "ostro".
2. **Rallenta** · nessun modo di segnare una riga come controllata e nessun "prossima riga" (passi 1, 5). Prova: `doubts` dipende solo da `confidence`, che cambia solo cambiando il codice.
3. **Rallenta** · testo originale lontano dalla riga e senza evidenziazione (passo 6).
4. **Fastidio** · unità tagliata (passo 7). Prova: screenshot a 1440 px, colonna Unità 104 px.

## Wireframe (bassa fedeltà, testi veri)

Desktop 1440:
```
┌────────────────────────────────────────────┐ ┌──────────────────────────────┐
│ 2 di 6 righe a posto · ne restano 4    [↓ Prossima da controllare] │ │ ▾ Testo originale             │
│ Le correzioni vengono ricordate…           │ │ La riga che stai controllando │
│ ▬▬▬ ▬▬▬ [▭▭▭] ▭▭▭ ▭▭▭ ▭▭▭                     │ │ è evidenziata qui.            │
└────────────────────────────────────────────┘ │ - 120 rotoli del solito …     │
┌ Scritto dal cliente │ Codice │ Q.tà │ Unità ┐ │ - [2 cartoni di film … 23]    │ ← evidenziata
│▌2 cartoni di film…  │FLM-2350│  2   │cartone│ │ - 10 scatole di guanti …      │
│  ● Da controllare   │        │      │       │ └──────────────────────────────┘
│  Oppure: FLM-NERO-23 · FLM-1750-M           │ ┌ Cliente / Rif. / Consegna ───┐
│  [✓ Va bene così]                           │ │ [Conferma ordine]            │
└─────────────────────────────────────────────┘ └──────────────────────────────┘
```
La colonna destra resta ferma mentre la tabella scorre (scorre da sola se più alta dello schermo).

Mobile 390: barra di controllo in alto a una colonna, pulsante "Prossima da controllare" a tutta larghezza (44 px); ogni riga è una scheda con "Va bene così" (44 px); il testo originale e il modulo seguono sotto. Sulla scheda attiva una barra petrolio a sinistra.

Stati: **vuoto** (nessuna riga: la barra non compare, resta "Aggiungi una riga") · **caricamento** (conferma: icona che gira sul pulsante, pulsanti disabilitati) · **errore** (messaggio sotto il modulo con `role="alert"`) · **tutto a posto** (barra verde, "6 di 6 righe a posto · puoi confermare l'ordine" e il pulsante "Conferma ordine" nella barra) · **confermato** (download CSV/XML in cima alla colonna destra, testo originale chiuso sotto).

Cosa capire in 3 secondi: "quante righe restano e qual è la prossima". Azione principale: "Prossima da controllare", poi "Conferma ordine".

## Decisioni e problema risolto
| Decisione | Problema |
|---|---|
| Lettura di riserva: scarta intestazioni, consegna e saluti; riferimento con una cifra obbligatoria ("2026/1184"); consegna nel suo campo; email del mittente per riconoscere un cliente già salvato (il nome in "Da:" non crea clienti: spesso è un ufficio) | 1 |
| Barra di controllo con conteggio "x di n righe a posto", un segmento per riga e "Prossima da controllare" (pattern UiPath Validation Station) | 2 |
| "Va bene così" su ogni riga in dubbio con codice e quantità: la riga diventa "Sicuro · Controllato da te" | 2 |
| Riga attiva evidenziata nel testo originale, che sta in cima alla colonna destra e resta visibile scorrendo | 3 |
| Colonna Unità a 128 px, Q.tà a 92 px (continua il pattern Primer sulle tabelle) | 4 |

Contrasto (calcolato, WCAG AA): testo evidenziato `#141c1a` su `#f4e2ba` 13,57:1 · bordo dei segmenti da fare `#7a4f05` su `#fffefa` 7,06:1 (≥ 3:1) · segmento fatto `#0f6e66` 6,04:1 · testo d'aiuto `#4b5552` 7,65:1 · bianco su petrolio 6,10:1. Focus visibile (stili esistenti di campi e pulsanti), aree cliccabili ≥ 44 px su mobile, scorrimento morbido solo senza `prefers-reduced-motion`.

## Dopo (simulazione)
Ordine d'esempio: **6 righe vere su 6** (prima 8, di cui 2 non articoli), riferimento "2026/1184", consegna compilata. Percorso: "Prossima da controllare" → "Va bene così" ×6 → "Conferma ordine" nella barra, senza scorrere fino al modulo. Nessun errore in console. Screenshot a 1440 e 390 px controllati nel giro.

## Da verificare con utenti veri
- "Va bene così" viene usato o le persone confermano l'ordine intero? (Misura: quota di righe "Controllato da te" sugli ordini confermati.)
- La lettura con AI (chiave in produzione) produce ancora righe spazzatura? Le stesse regole servono come rete di sicurezza.
- Traccia in `traccia-intervista.md`.
