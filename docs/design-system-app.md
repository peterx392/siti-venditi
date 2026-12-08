# Regole di design dell'app (Inordine, Dichiaro, Citato)

L'area abbonati deve sembrare la continuazione della home: stesso buio, stessi font, stesse forme. Chi entra dopo aver pagato non deve avere l'impressione di cambiare prodotto.

Tutto il tema sta in un solo file, `_core/app/bs-app.css`, copiato nei tre siti da `./_core/sync.sh <sito>`. Le pagine dell'app non scrivono colori, raggi o font a mano: usano le variabili qui sotto. Se una variabile manca, si aggiunge al file del tema, non alla pagina.

## 1. Da dove vengono i valori

| Variabile della home (`bs.css`) | Variabile dell'app | Uso |
|---|---|---|
| `--bs-night` | `--bg` | sfondo della pagina e del menu laterale |
| `--bs-ink` | `--surface` | schede, tabelle, moduli |
| `--bs-dark` | `--panel` | pannelli in evidenza dentro una scheda |
| `--bs-acc` | `--accent`, `--accent-ink` | voce di menu attiva, barra di avanzamento, link nel testo, parole in evidenza nei titoli |
| `--bs-line` / `--bs-line-strong` | `--border` / `--border-strong`, `--rule` | bordi da 1px, separatori |
| Instrument Sans | `--font-text` | tutto il testo |
| Fragment Mono | `--font-mono` | etichette, intestazioni di tabella, codici articolo, numeri tecnici |

Il selettore `:root:has(.app), .app` applica il tema solo dentro l'area abbonati: home, guide e pagine pubbliche restano come sono.

## 2. Identità per prodotto

Ogni prodotto ha la sua forma, presa dalla sua home. Si sceglie con `data-product` sul contenitore `.app` (lo scrive `AppShell`).

| | Inordine | Dichiaro | Citato |
|---|---|---|---|
| Notte / scheda / accento | `#0b0d0c` / `#121513` / `#c7ff9f` | `#16110d` / `#1e1712` / `#ffc8a6` | `#0a0d1a` / `#10152a` / `#ffe17a` |
| Font dei titoli | Archivo 560, larghezza 110% | Fraunces 340 | Instrument Serif 400 |
| Parola in evidenza nel titolo (`<em>`) | etichetta mono su fondo lime | corsivo pesca | evidenziatore giallo |
| Raggio delle schede | 20px | 30px | 24px con l'angolo in basso a sinistra a 6px (fumetto di una citazione) |
| Sfondo | griglia millimetrata leggera | bagliore caldo | bagliore blu notte |

Regola: un prodotto non prende in prestito i tratti di un altro. Se serve un elemento nuovo, si parte dalla home di quel prodotto.

## 3. Tipografia

- Titolo di pagina (`.app-title`, dato da `PageHead`): `clamp(2.2rem, 3.4vw, 3.4rem)`, interlinea 1.02, spaziatura negativa. Una sola parola o due in `<em>`, mai una frase intera.
- Occhiello (`eyebrow` di `PageHead`, classe `.app-eyebrow`): mono maiuscolo 0.75rem, colore accento. Facoltativo: serve quando la pagina ha un contesto (es. il nome del cliente).
- Etichette, intestazioni di tabella, legende: mono maiuscolo, colore `--fg-subtle`.
- Testo: 0.9375–1rem, interlinea 1.55, righe di massimo 65 caratteri (`max-width: 65ch` sulle introduzioni).
- Numeri in tabelle e indicatori: `font-variant-numeric: tabular-nums`; i numeri grandi dei KPI usano il font dei titoli del prodotto.

## 4. Colore e contrasto

Misurati sullo sfondo della pagina (rapporto WCAG):

| Testo | Inordine | Dichiaro | Citato |
|---|---|---|---|
| Bianco `#fff` | 19,5:1 | 18,7:1 | 19,3:1 |
| `--fg-muted` (bianco 64%) | 8,2:1 | 8,0:1 | 8,2:1 |
| `--fg-subtle` (bianco 50%) | 5,3:1 | 5,3:1 | 5,3:1 |
| Accento | 16,9:1 | 12,6:1 | 15,0:1 |
| Nero su accento (voce attiva, bottone in hover) | 18,2:1 | 14,1:1 | 16,3:1 |
| Bottone disattivato (bianco 50% su bianco 10%) | 4,9:1 | 4,8:1 | 4,9:1 |

Calcolati con la formula WCAG 2.x sui colori esatti del tema, l'8 dicembre 2026.

- `--fg-subtle` è il grigio più chiaro ammesso per il testo. Sotto il 50% di opacità solo bordi e decorazioni.
- L'accento è uno solo per prodotto e si usa poco: voce di menu attiva, barra di avanzamento, link dentro il testo, parola in evidenza nel titolo. Mai come sfondo di intere schede.
- Stati: ok `#8fe6b4`, avviso `#ffd27a`, errore `#ff9d92`, ciascuno con una versione morbida al 12% per gli sfondi (`--ok-soft`, `--warn-soft`, `--err-soft`). Un avviso è testo chiaro su `--warn-soft` con bordo avviso al 30%.

## 5. Componenti

- **Bottone principale** (`.btn-primary`): bianco con testo nero, a pillola; in hover diventa del colore d'accento. Disattivato: bianco al 10% con testo bianco al 50%, cursore `not-allowed`.
- **Bottone secondario** (`.btn-secondary`): trasparente, bordo bianco al 28%, testo bianco; in hover il bordo diventa pieno.
- **Bottone leggero** (`.btn-ghost`): testo `--fg-muted`, in hover fondo bianco al 6%.
- **Pressione**: tutti i bottoni `scale(0.97)` su `:active`. **Focus**: anello di 2px nel colore d'accento con 3px di distacco.
- **Menu laterale**: fondo notte, voci a pillola alte 44px; voce attiva su accento con testo nero.
- **Schede** (`.card`, `.setup`, `.table-wrap`, `.kpi`, `.empty-state` …): fondo `--surface`, bordo da 1px, raggio del prodotto. Nessuna ombra scura: la profondità viene dal bordo e da un filo di luce in alto.
- **Schede di navigazione** (`.tabs`): testo `--fg-muted`, la scheda attiva è bianca con sottolineatura d'accento. Non sono link colorati.
- **Link nel testo**: accento, sottolineati. La regola vale solo dentro paragrafi, elenchi, celle, note e avvisi: menu, schede e bottoni restano neutri.
- **Campi**: fondo bianco al 4%, bordo `--border-strong`, in focus bordo e anello d'accento. Altezza minima 44px.
- **Tabelle**: intestazioni mono maiuscole, righe separate da `--rule`, celle numeriche allineate a destra.
- **Logo**: quadrato d'accento con segno nero, identico all'header scuro della home.

## 6. Spazi e misure

- Scala: 4, 8, 12, 16, 24, 32, 48, 64. Lo spazio tra gruppi diversi è almeno il doppio di quello dentro un gruppo.
- Contenuto largo al massimo 1180px; lo sfondo (griglia o bagliore) riempie tutta la larghezza.
- Raggi: 12 / 16 / 24 / 32 più il raggio delle schede del prodotto. Dentro una scheda, il raggio interno è quello esterno meno il padding.
- Su mobile: aree toccabili di almeno 44×44px, il menu laterale diventa un pannello, le schede di navigazione scorrono in orizzontale.

## 7. Movimento

- Curva unica `cubic-bezier(0.16, 1, 0.3, 1)`; 160ms per hover e pressione, 250–400ms per pannelli.
- Si animano solo `transform` e `opacity`.
- Con `prefers-reduced-motion: reduce` restano solo le dissolvenze.

## 8. Stampa

I resoconti mensili si stampano: in `@media print` il tema torna chiaro (sfondo bianco, testo nero, bordi grigi) e menu e bottoni spariscono (`.no-print`).

## 9. Prima di pubblicare una pagina nuova

1. Usa `PageHead` per titolo, introduzione e azioni; nessun titolo scritto a mano.
2. Nessun colore, raggio o font scritto nella pagina: solo variabili.
3. Screenshot a 1440px e a 390px, controlla che non ci sia scorrimento orizzontale.
4. Ogni elemento cliccabile ha hover, pressione e focus visibile.
5. Contrasto del testo almeno 4,5:1 (vedi tabella al punto 4).
