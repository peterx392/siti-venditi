# Citato · Registro dei pattern dai siti di riferimento

Regola: **un tipo di elemento per sito, e ogni tipo preso da un solo sito**. Si riproduce il meccanismo, riscritto da zero con i token di Citato (carta, inchiostro, matita rossa, Instrument Serif, Geist Mono). Niente codice, testi, immagini, icone, font o marchi dei siti di riferimento.

Stato al 7 dicembre 2026: registro **avviato**. In questo giro gli elementi di movimento sono stati presi dalla documentazione ufficiale delle librerie usate (letta tramite Context7), non da siti premiati: la ricerca su Awwwards, CSS Design Awards, FWA, Godly e Land-book è da fare nel prossimo giro su Citato, con WebFetch, per completare 10-15 siti.

## Tipi già assegnati

| Tipo di elemento | Fonte | Stato |
|---|---|---|
| Microinterazioni e movimento: sezione fissa con scena che cambia allo scorrimento | GSAP ScrollTrigger, documentazione ufficiale (gsap.com/docs/v3/Plugins/ScrollTrigger) | **implementato 2026-12-07** (`app/(sito)/page.tsx`, `components/ed/EdMotion.tsx`, `app/citato-ed.css`) |
| Tipografia dei titoli: righe che salgono da una maschera | GSAP SplitText, documentazione ufficiale (gsap.com/docs/v3/Plugins/SplitText) | **implementato 2026-12-07** (stessi file) |
| Scorrimento morbido con la rotella | Lenis, README ufficiale v1.3.27 (github.com/darkroomengineering/lenis) | **implementato 2026-12-07** (`components/ed/EdMotion.tsx`) |

Tipi ancora liberi (da assegnare a siti premiati o SaaS di riferimento, uno per sito): hero, navigazione, tabella prezzi, FAQ, moduli e campi, stati vuoti, onboarding, cruscotto/KPI, grafico dell'andamento, tabelle dati, dettaglio di un record, confronto con concorrenti, elenco di fonti, checklist/piano d'azione, report stampabile, stato di caricamento lungo (un controllo dura decine di secondi), footer, chiamata all'azione finale.

Priorità per il prossimo giro (dai problemi UX ancora aperti): stato di caricamento lungo del controllo, dettaglio del controllo (risposte e fonti), report stampabile.
