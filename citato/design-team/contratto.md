# Contratto di design — Citato

> Unica fonte di verità per l'implementazione. Approvazione: l'utente ha chiesto di implementare direttamente (messaggio del 6/12/2026: "per ognuno usa questa skill e implementa le modifiche"); nessun costo nuovo incluso.

## 1. Concept
Il passaparola, sottolineato: il ritaglio in cui il tuo nome compare evidenziato, con accanto la fonte. · Aggettivi guida: citabile, verificabile, di quartiere · Da evitare: hype da growth hacker, AI SaaS generico, registro da agenzia SEO

## 2. Le mosse principali
1. Evidenziatore ambra come segno unico (Every)
2. Ritagli di carta su fondo quasi-nero caldo (Every, Delphi)
3. Nota a piè di pagina: fonte, AI, data, esempio (Every, GOV.UK)
4. Indice di esempio come classifica di giornale (brief)
5. Blocco 'Cosa non promettiamo' (brief)
6. Domande in corsivo come titoli (Every)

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
File toccati: app/globals.css, app/theme.css, lib/brand.ts, lib/types.ts, lib/site.ts, app/page.tsx, components/{Header,Pricing}.tsx, components/product/{HeroVisual,Extra,Demo}.tsx, app/guide/page.tsx, app/opengraph-image.tsx.

## 11. Fuori perimetro
Route API, JSON-LD, robots, sitemap, llms.txt (solo lettura); dati legali segnaposto (da fornire dall'utente); immagini generate.
