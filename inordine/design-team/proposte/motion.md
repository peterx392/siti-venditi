# Proposta motion — Inordine
Personalità: il lavoro che si mette in ordine. Poco, preciso, una volta sola.
Token: --dur-fast 160ms, --dur-base 280ms, --dur-enter 600ms; --ease-out cubic-bezier(.16,1,.3,1).
Gesto firma (hero, ~2 s): righe del modulo entrano con stagger 90ms (translateY 6px→0, opacity); a 1.0 s i codici passano da "———" al codice (crossfade 280ms); a 1.7 s compare il **visto** petrolio (opacity 0→1, scale 1.12→1, rotate fisso -4deg, 360ms).
Scroll: ingressi esistenti (Reveal) con stagger 60ms sulle righe delle tabelle. Nessun parallax, nessun loop.
Reduced motion: tutto allo stato finale, nessuna animazione.
Libreria: nessuna (CSS + IntersectionObserver).
