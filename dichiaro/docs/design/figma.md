# Dichiaro · File Figma

- File: **Dichiaro – Design** · https://www.figma.com/design/sZCT138cMUjbgsYDGiMn1o · chiave `sZCT138cMUjbgsYDGiMn1o` · creato il 7 dicembre 2026 (account Figma "argo", team Tecnologin's team, piano Starter, posto "View"). Nei giri successivi riusare questo file, non crearne altri.
- Pagine: `0:1` "Prima 2026-12-07" · `1:2` "Proposta 2026-12-07" · `1:3` "Dopo 2026-12-07".
- Variabili: collezione `VariableCollectionId:1:4` "Dichiaro · token" (modalità "Chiaro"): 13 colori da `app/theme.css` (`color/bg`, `color/surface`, `color/fg`, `color/fg-muted`, `color/accent`…), spaziature `space/1…8` e raggi `radius/sm|md|lg`. **Da correggere al prossimo giro**: i raggi nel codice sono 6/10/16/24 px (`--radius-sm|md|lg|xl` in `app/globals.css`), nel file sono stati creati a 8/12/16.

## Giro del 7 dicembre 2026
- Creati file, pagine e variabili. Poi il server Figma ha risposto "limite di chiamate MCP del piano Starter raggiunto": schermate Prima/Proposta/Dopo **non** caricate.
- Pronti in locale per il prossimo giro (HTML autonomo con stili calcolati, da importare con `html_to_figma` sulla pagina "Prima"): Panoramica e Fascicolo, 1440 e 390 px, da rigenerare con `tools/figma_capture.py` (salva in `/tmp/figma-*.html`).
- Wireframe e decisioni del giro sono in `docs/ux/2026-12-07-primi-passi-e-checklist.md`; gli screenshot prima/dopo (Playwright, 1440 e 390 px) sono stati controllati nel giro ma non salvati nel repository.
- Per avere Figma nei giri automatici serve un piano con più chiamate MCP (o un posto "Full/Dev" nel team) — decisione di Pietro.
