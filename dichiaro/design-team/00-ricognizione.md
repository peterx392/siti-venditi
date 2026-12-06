# Ricognizione — Dichiaro

Sito di vendita di **Dichiaro**: software per distributori di imballaggi che organizza la documentazione del Regolamento (UE) 2025/40 (PPWR): legge schede tecniche e dichiarazioni dei fornitori, crea un fascicolo per articolo, segnala cosa manca, prepara le email ai fornitori e offre un portale clienti con link/QR. Non certifica la conformità. Pubblico: titolari, responsabili qualità/acquisti di distributori di imballaggi e forniture industriali; secondario: aziende che fanno stampare il proprio marchio sugli imballaggi (diventano "fabbricanti"). Obiettivo: analizzare una scheda tecnica nella demo → richiedere una prova/abbonamento. Prezzi: Check 290 € una tantum, 149/349 €/mese.

Stato attuale del design: direzione "documentale e affidabile, come un fascicolo". Fraunces Variable (display peso 480, corsivo per l'accento) + Geist. Carta calda #f7f3ec, inchiostro #211a14, accento kraft #9a4a1c. Hero con mockup di fascicolo a fogli sovrapposti. Sezione Extra: timeline scadenze + quiz "sei fabbricante?". Valutazione: già caratterizzato, ma struttura delle sezioni identica agli altri siti (template condiviso).

## Stack
- Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript 5.9. Nessun Tailwind: CSS puro.
- Nessuna libreria di animazione installata: ingressi con IntersectionObserver (`components/Reveal.tsx`) + transizioni CSS.
- Font: pacchetto `geist` (next/font/local, variabili `--font-geist-sans`, `--font-geist-mono`) e Fontsource (`@fontsource-variable/fraunces`, `@fontsource/instrument-serif`) importati in `lib/fonts.ts`. Attenzione: l'ambiente di build in sandbox può non raggiungere Google Fonts: preferire pacchetti npm (Fontsource, `geist`) o file locali in `app/fonts` con `next/font/local`.
- Icone: `lucide-react` (stroke 1.6).
- AI: `@anthropic-ai/sdk` nelle route `app/api/demo`. Lead: Supabase in `app/api/lead`.
- Deploy: Vercel (`vercel.json`, regione fra1). Build: `npx next build`. Avvio: `npx next start -p <porta>`.
- Screenshot: `python3 /home/claude/sites/shot.py http://localhost:<porta> <nome> / /demo` (Playwright + Chrome) salva in /home/claude/shots.

## Struttura (uguale nei tre siti, contenuti diversi)
- `app/layout.tsx` (header, footer, JSON-LD), `app/page.tsx` (landing: hero, problema/statistiche, come funziona, funzionalità, sezione Extra di prodotto, prezzi, FAQ, guide, CTA finale con form), `app/demo/page.tsx`, `app/guide/page.tsx`, `app/guide/[slug]/page.tsx`, `app/contatti`, `app/privacy`, `app/termini`, `app/not-found.tsx`, `app/opengraph-image.tsx`, `app/icon.svg`, `robots.ts`, `sitemap.ts`, `llms.txt/route.ts`.
- Stili: `app/globals.css` (design system condiviso: token spazi/raggi/ombre/scala testo, componenti) + `app/theme.css` (colori, font e componenti specifici del prodotto).
- Componenti condivisi: `components/Header.tsx` (client, header che si compatta allo scroll), `Footer.tsx`, `Logo.tsx`, `Reveal.tsx`, `Faq.tsx` (details/summary), `Pricing.tsx`, `LeadForm.tsx`, `FilePicker.tsx`, `Icon.tsx`, `JsonLd.tsx`.
- Componenti di prodotto: `components/product/HeroVisual.tsx`, `Extra.tsx`, `Demo.tsx` (+ eventuali sotto-componenti).
- Contenuti: `lib/site.ts` (tutti i testi della landing, prezzi, FAQ), `lib/guides.ts` (3 guide). Colori per OG in `lib/brand.ts`.
- Immagini: nessuna foto. Visual dell'hero costruito in HTML/CSS (mockup di prodotto). Nessun asset generato.

## Vincoli
- Le funzioni SEO/GEO (metadata, JSON-LD, robots, sitemap, llms.txt) e le route API non vanno rotte.
- Testi con dati e fonti verificate: non inventare statistiche, testimonianze o loghi di clienti.
- Accessibilità AA già verificata sui colori attuali (vedi tema). prefers-reduced-motion già gestito.
- Nessun budget approvato per immagini generate (Higgsfield): eventuali risorse generate vanno solo stimate e marcate come opzionali.

## Screenshot attuali
`design-team/screenshot/prima/` (desktop 1440, mobile 390).
