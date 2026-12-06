# Contratto di design — Dichiaro

> Unica fonte di verità per l'implementazione. Approvazione: l'utente ha chiesto di implementare direttamente (messaggio del 6/12/2026: "per ognuno usa questa skill e implementa le modifiche"); nessun costo nuovo incluso.

## 1. Concept
Il fascicolo aperto sul tavolo dell'ufficio qualità: ogni foglio al suo posto, e quello che manca segnato a margine. · Aggettivi guida: verificabile, ordinato, concreto · Da evitare: allarmistico, da certificazione, SaaS generico

## 2. Le mosse principali
1. Scheda catalografica come unità (Rijksmuseum, GOV.UK)
2. 'Verificato al…' sotto ogni regola (GOV.UK)
3. Il documento mancante disegnato (UNESCO Virtual Museum)
4. Fraunces asciutto + Geist + Mono per riferimenti (OpenAI)
5. Bivio a linguette Vendo/Compro (brief)
6. Registro Fa / Non fa (GOV.UK)

## 3-8. Tipografia, colore, layout, motion, immagini, copy
Valori esatti nelle proposte approvate senza modifiche, salvo le decisioni in bacheca:
- `proposte/tipografia.md`, `proposte/colore.md` (contrasti verificati con calcolo dall'orchestratore), `proposte/layout.md` (include copy-UX), `proposte/motion.md`, `proposte/immagini.md`.
Risorse generate: nessuna. **Costo totale: 0 crediti.**

## 9. Conflitti risolti
Vedi `bacheca.md`: tutti i messaggi chiusi con STATO: risolto.

## 10. Piano di implementazione
| Ordine | Ruolo | File | Contenuto |
|---|---|---|---|
| 1 | Fondamenta | app/globals.css, app/theme.css, lib/fonts.ts, lib/brand.ts | token, font, colori, motion token |
| 2 | Sezioni e copy | lib/types.ts, lib/site.ts, app/page.tsx, components/* | nuova struttura home, componenti, testi |
| 3 | Motion | theme.css, HeroVisual | gesto firma e reduced motion |
File toccati: app/globals.css, app/theme.css, lib/fonts.ts, lib/types.ts, lib/site.ts, app/page.tsx, components/{Header,Pricing}.tsx, components/product/{HeroVisual,Extra,Demo}.tsx, app/guide/page.tsx.

## 11. Fuori perimetro
Route API, JSON-LD, robots, sitemap, llms.txt (solo lettura); dati legali segnaposto (da fornire dall'utente); immagini generate.
