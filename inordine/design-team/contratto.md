# Contratto di design — Inordine

> Unica fonte di verità per l'implementazione. Approvazione: l'utente ha chiesto di implementare direttamente (messaggio del 6/12/2026: "per ognuno usa questa skill e implementa le modifiche"); nessun costo nuovo incluso.

## 1. Concept
Il modulo d'ordine che si compila da solo, con il visto finale di chi conosce il magazzino. · Aggettivi guida: concreto, verificabile, ordinato · Da evitare: AI magica, template SaaS americano, corporate freddo

## 2. Le mosse principali
1. La riga del modulo come unità del sito (Speakeasy, GOV.UK)
2. Modulo hero che cambia stato: codice abbinato e visto (Speakeasy)
3. Archivo stretto da listino + Geist + Geist Mono con ruoli rigidi (OpenAI)
4. Il visto petrolio come segno del marchio (brief)
5. Calcolatore al posto delle statistiche (brief)
6. Listino prezzi come tabella (cataloghi tecnici)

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
File toccati: app/globals.css, app/theme.css, lib/fonts.ts, lib/brand.ts, lib/types.ts, lib/site.ts, app/page.tsx, components/{Header,Pricing,Footer}.tsx, components/product/{HeroVisual,Extra,RoiCalculator,Demo}.tsx, app/guide/page.tsx, app/opengraph-image.tsx.

## 11. Fuori perimetro
Route API, JSON-LD, robots, sitemap, llms.txt (solo lettura); dati legali segnaposto (da fornire dall'utente); immagini generate.
