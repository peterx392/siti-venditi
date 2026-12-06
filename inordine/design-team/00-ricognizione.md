# Ricognizione — Inordine

Sito di vendita di **Inordine**: SaaS per grossisti e distributori B2B italiani che legge ordini da email/PDF/foto, abbina i codici articolo al catalogo e prepara l'ordine per il gestionale (Danea Easyfatt, TeamSystem…), con conferma umana. Pubblico: titolari e responsabili ufficio ordini di PMI distributive (es. forniture industriali, Bergamo/Brescia). Obiettivo di conversione: provare la demo con un proprio ordine → richiedere un pilota di 30 giorni (form contatti). Prezzi: setup 990 € + 149/299 €/mese.

Stato attuale del design: direzione "tecnico e preciso, come un registro ben tenuto". Geist Sans per tutto (display peso 620, tracking -0.045em) + Geist Mono per etichette. Neutri tinti verde (#f6f8f7 fondo, #0d1f1c testo), accento petrolio #0f6e66. Hero a due colonne con mockup email→ordine animato. Calcolatore ROI (pannello scuro). Struttura a sezioni alternate chiaro/tinto. Valutazione dell'orchestratore: pulito ma "SaaS standard"; hero e sezioni seguono pattern comuni (eyebrow, H2 centrato, griglia 3 card).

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
