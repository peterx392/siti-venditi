# Citato Business Plan

Versione del 7 dicembre 2026 · documento interno per le decisioni del fondatore · cifre in euro, IVA esclusa.

Legenda: **[misurato]** dato osservato con la fonte; **[fonte]** dato esterno con fonte e anno; **[ipotesi]** stima nostra, con il motivo. Nessuna cifra di questo documento è una promessa di risultato. Citato misura e consiglia: non garantisce posizioni nelle risposte delle AI.

## 1. Sintesi

**In una frase: Citato ha un prodotto che funziona e una domanda in crescita (gli italiani chiedono consigli agli assistenti AI), ma vende a un prezzo basso a clienti piccoli: funziona solo se l'acquisizione diventa quasi automatica e se i costi AI restano sotto controllo sul piano B2B.**

- **Cosa.** Un'app web che pone agli assistenti AI (Claude oggi; ChatGPT, Perplexity e Gemini quando le chiavi sono attive) le domande che i clienti di un'attività fanno davvero, con la ricerca web attiva. Mostra se l'attività viene nominata, chi compare al posto suo, quali fonti pesano, un punteggio 0-100 e un piano d'azione. Un controllo automatico al mese, più controlli manuali. Audit gratuito sul sito.
- **Per chi.** Attività locali (ristoranti, studi, negozi), marchi ed e-commerce, aziende B2B italiane.
- **Perché noi.** In italiano, prezzi pubblici da 29 € al mese (i concorrenti verificati partono da circa 95 $ al mese), azioni concrete invece di grafici, metodo dichiarato. Non c'è ancora un vantaggio difendibile dimostrato: chiunque può costruire un monitoraggio simile.
- **Quanto serve.** Nessun capitale esterno nello scenario di base: costi fissi tra 70 e 370 € al mese nel 2027, più il tempo del fondatore (non retribuito nel modello).
- **Cosa ci si può aspettare.** Con le ipotesi della §10: circa 58 clienti e 3.700 € di MRR a fine 2027, circa 304 clienti e 19.300 € di MRR a fine 2029. È sotto la quota di 25.000 € assegnata a Citato in `docs/crescita.md`: senza un canale che porti più di 20 clienti nuovi al mese dal 2029, l'obiettivo non si raggiunge.

## 2. Problema e opportunità

**Conclusione: l'uso degli assistenti AI in Italia è triplicato in due anni e chi cerca un consiglio riceve una risposta con pochi nomi; chi non è tra quei nomi non lo sa.**

- ChatGPT aveva 9,6 milioni di utenti mensili in Italia a luglio 2026 (3,1 milioni a luglio 2024); Gemini 9,4 milioni (0,9 milioni nel 2024). [fonte: Osservatorio IA di Vincenzo Cosenza su dati Audicom, riportato da L'Adige, 16/10/2026]
- Il 43% delle ricerche Google con una risposta AI finisce senza clic, contro il 34% di quelle senza. [fonte: Semrush, riportato da HubSpot; dato già citato sul sito]
- L'82-84% delle citazioni dei modelli linguistici arriva da fonti esterne al marchio (articoli, recensioni, community). [fonte: Muck Rack, riportato da Agenda Digitale]
- L'uso dell'AI nelle imprese italiane con almeno 10 addetti è raddoppiato in un anno: 16,4% nel 2025 contro 8,2% nel 2024. [fonte: Istat, Imprese e ICT 2025] È un segnale di attenzione al tema, non una misura della domanda per Citato.
- Il problema che Citato ipotizza per il titolare: non sa cosa rispondono le AI, non sa chi viene consigliato al suo posto e non sa cosa fare. [ipotesi, da `docs/prodotto.md`; mai misurato con interviste]

## 3. Prodotto

**Conclusione: il flusso completo (profilo → domande → controllo → punteggio → azioni) funziona; da questo giro il piano d'azione non resta mai vuoto e la Panoramica dice in una frase com'è andata.**

| Funzione | Stato (codice al 7/12/2026) |
|---|---|
| Profilo attività e 5 domande iniziali (scritte dall'AI o da modelli di riserva) | presente; frasi di riserva corrette il 7/12 |
| Controllo con Claude Haiku 5.5 e ricerca web (max 2 ricerche per domanda) | presente; in produzione serve `ANTHROPIC_API_KEY` |
| ChatGPT (gpt-5-mini con web search), Perplexity (sonar), Gemini | presenti nel codice, attivi solo con le rispettive chiavi (oggi assenti) |
| Punteggio 0-100 (presenza 50%, posizione 20%, sito citato 15%, tono 15%) | presente |
| Concorrenti citati e fonti più usate | presente |
| Piano d'azione (5-7 azioni dall'AI; azioni dai fatti misurati se l'AI non risponde) | presente; riserva aggiunta il 7/12 |
| Controllo tecnico del sito (robots per i bot AI, dati strutturati, ecc.) | presente |
| Controllo automatico mensile (cron Vercel) | presente; serve `CRON_SECRET` |
| Ripetizione della stessa domanda più volte nello stesso controllo | **assente** (il sito dal 7/12 dice "ogni mese le stesse domande") |
| Report stampabile | presente (pulsante stampa) |

Limiti del piano (da `lib/app-config.ts`): Locale 29 € · 15 domande · 2 controlli manuali/mese; Brand 79 € · 40 domande · 4 manuali; B2B Pro 199 € · 100 domande · 8 manuali. Setup "fatto per te" da 490 € una tantum (dal sito).

## 4. Mercato

**Conclusione: il mercato teorico è molto ampio, ma quello raggiungibile è definito dalla parte di imprese che investe già nella visibilità online: un dato che oggi non abbiamo e che va stimato.**

- **TAM (limite superiore, top-down).** 4.616.886 imprese attive in Italia nel 2023 [fonte: Istat, Annuario statistico 2025, cap. 14] × 762 € l'anno (ricavo medio per cliente, §10) = **3,5 miliardi € l'anno**. Non tutte hanno clienti che chiedono consigli alle AI: è solo un tetto.
- **SAM (ipotesi).** Imprese con sito o presenza online curata: 30% [ipotesi: Istat non pubblica la quota di microimprese con sito; il 94,8% delle imprese ha al massimo 9 addetti, fonte Istat 2023] → 1,385 milioni. Di queste, quelle in settori dove i clienti chiedono consigli (servizi locali, ristorazione e alloggio, commercio, marchi di consumo, servizi B2B): 50% [ipotesi] → **circa 692.000 imprese, 527 milioni € l'anno**.
- **SOM (dal modello).** 304 clienti a fine 2029 = **0,04% del SAM**, circa 232.000 € l'anno di ricavi ricorrenti. Il limite non è il mercato ma il costo di acquisizione (§7).
- **Verifica dal basso (da fare).** Contare in 2-3 province le attività con sito e scheda Google curata in 5 settori; oggi non c'è un dato misurato.
- **Segmenti.** Attività locali (prezzo basso, decisione rapida, abbandono alto), marchi ed e-commerce (ricavo medio più alto), B2B (ciclo di vendita lungo, valore alto, costo AI alto per i 100 controlli).

## 5. Modello di business

**Conclusione: abbonamento mensile senza vincolo, margine lordo stimato del 78% con quattro assistenti attivi; il piano B2B Pro ha il margine più basso.**

| Voce | Valore | Natura |
|---|---|---|
| Locale / Brand / B2B Pro | 29 / 79 / 199 € al mese | prezzi da `lib/app-config.ts` |
| Mix dei nuovi clienti | 55% / 35% / 10% | [ipotesi: le attività locali sono il segmento più numeroso e il primo canale di contatto (E4)] |
| Ricavo medio per cliente (ARPA) | 63,50 € al mese | calcolato dal mix |
| Costo AI per domanda per assistente | ~0,03 € | [ipotesi; per Claude: Haiku 5.5 a 0,10 $/0,50 $ per milione di token, ricerca web 10 $ ogni 1.000 ricerche, fonte docs Anthropic letta il 7/12/2026: con 2 ricerche e ~15.000 token di risultati ≈ 0,022 $; per gli altri assistenti costo non verificato] |
| Costo AI al mese per cliente | Locale 3,60 € · Brand 14,40 € · B2B Pro 60 € | domande × controlli (1 automatico + metà dei manuali per Locale, tutti per gli altri) × 4 assistenti × 0,03 € |
| Commissioni Stripe | 1,5% + 0,25 € | [ipotesi: carte europee; da verificare sul conto Stripe] |
| Setup "fatto per te" | 490 €, 10% dei nuovi clienti, 120 € di costo | [ipotesi] |

Con un solo assistente (oggi in produzione c'è solo Claude) i costi AI si dividono per quattro, ma il prodotto vale meno.

## 6. Concorrenza

**Conclusione: esistono strumenti affermati di monitoraggio della visibilità AI, in inglese e con prezzi d'ingresso più alti; non risulta (da verificare) uno strumento italiano a prezzo da attività locale. La differenza non è ancora difendibile.**

| | Citato | Peec AI | Otterly.ai |
|---|---|---|---|
| Prezzo d'ingresso | 29 € al mese | 95 $ al mese (Starter) | prezzo non riportato nella pagina letta |
| Domande/prompt nel piano d'ingresso | 15 | 50 | 16 (con 4 motori) |
| Assistenti | Claude; ChatGPT, Perplexity, Gemini con chiavi | 3 a scelta tra 9 (ChatGPT, Perplexity, AI Overview, AI Mode, Gemini…) | tutti i motori in ogni piano |
| Lingua dell'interfaccia | italiano | inglese (da verificare) | inglese (da verificare) |
| Piano d'azione scritto | sì | non verificato | non verificato |
| Fonte | `lib/app-config.ts` | peec.ai/pricing, letto il 7/12/2026 | help.otterly.ai, letto il 7/12/2026 |

Profound, Semrush, Ahrefs e le agenzie italiane che vendono "GEO" non sono stati verificati in questo giro: da aggiungere con le pagine prezzi ufficiali. Il rischio più concreto: le suite SEO già usate dalle agenzie aggiungono la visibilità AI come funzione inclusa.

## 7. Acquisizione clienti (go-to-market)

**Conclusione: oggi l'acquisizione è zero misurato; il prezzo basso richiede canali che costano poco per cliente (sito, audit gratuito, agenzie partner), non vendita uno a uno.**

- **Stato al 7/12/2026 [misurato].** 0 abbonati, 0 contatti reali dal sito (Supabase `leads`: solo una riga di prova), 1 audit di prova (Supabase `demo_runs`), visite non misurate (Vercel Web Analytics non attivo). 5 email inviate il 7/12 con orari proposti (trattoria, enoteca, studio dentistico, frantoio con e-commerce, azienda B2B), 0 risposte finora (foglio "Pipeline vendite"); altre 6 bozze (E4, provincia di Bergamo) in attesa del via di Pietro.
- **SEO e AI (da `docs/seo.md`).** Il sito è tecnicamente in ordine (pagine statiche, un H1, robots aperto ai bot AI, `llms.txt`, dati strutturati senza recensioni inventate, sitemap con date reali dal 7/12). Mancano: dominio proprio, profili esterni (`sameAs`), più di 3 guide, Search Console verificata. Per un prodotto che vende visibilità nelle AI, essere citato è anche la prova del metodo.
- **Audit gratuito come imbuto.** Visita → audit (1 minuto) → email con il report → abbonamento. Tassi di lavoro [ipotesi uguali agli altri prodotti, `docs/crescita.md`]: visita → demo 8%, demo → contatto 25%.
- **Agenzie web e consulenti marketing come partner** [ipotesi da testare]: un'agenzia con 30 clienti locali potrebbe rivendere il piano Locale con il suo marchio sul report. Richiede Pietro e un accordo di commissione.
- **Contributo all'obiettivo di 100.000 €.** Quota assegnata: 25.000 € (301 clienti a 83 €). Con l'ARPA del modello (63,50 €) servono 394 clienti; il modello arriva a 304 a fine 2029.

## 8. Operazioni e tappe

**Conclusione: il prodotto è pronto per i primi clienti appena sono attive le chiavi e Stripe; le tappe successive sono di misura, non di sviluppo.**

| Quando | Tappa | Chi |
|---|---|---|
| Dicembre 2026 | Chiavi AI in produzione, Stripe, Web Analytics, Search Console | Pietro |
| Gennaio 2027 | Primi 5 audit reali e prime 3 interviste (traccia in `docs/ux/traccia-intervista.md`) | Pietro |
| Febbraio 2027 | Ripetizioni della stessa domanda nel controllo (oggi assenti) | sviluppo |
| Marzo 2027 | Primo accordo con un'agenzia web | Pietro |
| Giugno 2027 | 20 clienti, abbandono mensile misurato | — |

## 9. Team

**Conclusione: da completare.** Pietro Pasini, fondatore (ruolo ed esperienza da completare). Nessun altro membro. Nel modello, dal 2028, un collaboratore part-time per l'assistenza clienti (1.500 € al mese) [ipotesi].

## 10. Proiezioni a 3 anni

**Conclusione: nello scenario di base Citato copre i costi vivi dal primo mese perché il tempo del fondatore non è contato; il risultato dipende quasi tutto dal ritmo dei nuovi clienti e dall'abbandono.**

### Tabella delle ipotesi (unica fonte di tutte le cifre)

| Ipotesi | Valore | Motivo |
|---|---|---|
| Inizio vendite | gennaio 2027 | servono chiavi AI e Stripe (dicembre 2026) |
| Nuovi clienti al mese 2027 | 1, 2, 3, 4, 5, 6, 6, 6, 8, 9, 10, 10 | contatti diretti più audit; nessun dato misurato |
| Nuovi clienti al mese 2028 | 12 (gen-giu), 16 (lug-dic) | crescita delle guide e primi partner |
| Nuovi clienti al mese 2029 | 20 (gen-giu), 26 (lug-dic) | partner a regime |
| Abbandono mensile | 5% | attività piccole, nessun vincolo; da misurare |
| ARPA | 63,50 € | mix 55/35/10 (§5) |
| Costi variabili per cliente | 14,22 € al mese | AI 13,02 € + Stripe 1,20 € (§5) |
| Setup | 10% dei nuovi × 490 €, costo 120 € | §5 |
| Costi fissi | 70 €/mese (gen-mar 2027), 370 € (apr-dic 2027: +300 € di marketing), 2.450 € (2028: infrastruttura 150, marketing 800, assistenza 1.500), 3.900 € (2029: 400, 2.000, 1.500) | infrastruttura Vercel e Supabase a pagamento, marketing, assistenza |
| Compenso del fondatore | non incluso | da decidere |

### Primo anno, mese per mese (2027)

| Mese | Nuovi | Persi | Clienti | MRR | Setup | Ricavi | Costi variabili | Costi fissi | Risultato | Cassa cumulata |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| gen | 1 | 0,0 | 1,0 | 64 | 49 | 112 | 26 | 70 | 16 | 16 |
| feb | 2 | 0,1 | 3,0 | 187 | 98 | 285 | 66 | 70 | 149 | 166 |
| mar | 3 | 0,1 | 5,8 | 368 | 147 | 515 | 119 | 70 | 327 | 493 |
| apr | 4 | 0,3 | 9,5 | 604 | 196 | 800 | 183 | 370 | 247 | 739 |
| mag | 5 | 0,5 | 14,0 | 891 | 245 | 1.136 | 260 | 370 | 507 | 1.246 |
| giu | 6 | 0,7 | 19,3 | 1.228 | 294 | 1.522 | 347 | 370 | 805 | 2.051 |
| lug | 6 | 1,0 | 24,4 | 1.547 | 294 | 1.841 | 419 | 370 | 1.053 | 3.104 |
| ago | 6 | 1,2 | 29,1 | 1.851 | 294 | 2.145 | 487 | 370 | 1.288 | 4.392 |
| set | 8 | 1,5 | 35,7 | 2.266 | 392 | 2.658 | 604 | 370 | 1.685 | 6.077 |
| ott | 9 | 1,8 | 42,9 | 2.725 | 441 | 3.166 | 718 | 370 | 2.077 | 8.154 |
| nov | 10 | 2,1 | 50,8 | 3.223 | 490 | 3.713 | 842 | 370 | 2.501 | 10.656 |
| dic | 10 | 2,5 | 58,2 | 3.697 | 490 | 4.187 | 948 | 370 | 2.869 | 13.525 |

I clienti sono medie del modello (per questo hanno decimali).

### Tre anni

| Anno | Nuovi clienti | Clienti a fine anno | MRR a dicembre | Ricavi | Costi variabili | Costi fissi | Risultato prima del compenso del fondatore |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2027 | 70 | 58 | 3.697 | 22.080 | 5.019 | 3.540 | 13.524 |
| 2028 | 168 | 163 | 10.348 | 95.218 | 21.499 | 29.400 | 44.318 |
| 2029 | 276 | 304 | 19.285 | 194.242 | 43.789 | 46.800 | 103.655 |

### Indicatori

- Margine lordo per cliente: (63,50 − 14,22) / 63,50 = **77,6%**.
- Valore del cliente (margine / abbandono): 49,28 € / 5% = **986 €**. Per restare sano il costo di acquisizione (CAC) deve stare sotto circa 330 € (un terzo del valore). Oggi il CAC non è misurato.
- Primo mese con risultato positivo: gennaio 2027 (senza compenso del fondatore). Punto più basso di cassa: 0 €.
- Sensibilità: con abbandono al 8% invece del 5%, i clienti a fine 2029 scendono di circa un terzo (stima da verificare rifacendo il modello).

## 11. Fabbisogno e uso dei fondi

**Conclusione: nessun finanziamento esterno necessario nello scenario di base; servono soldi solo per comprare acquisizione più veloce, e solo dopo aver misurato il CAC.**

| Uso (2027) | Importo | Quota |
|---|---:|---:|
| Infrastruttura e servizi (Vercel, Supabase, dominio, email) | 840 € | 24% |
| Marketing (guide, piccoli test di annunci) | 2.700 € | 76% |
| **Totale costi fissi 2027** | **3.540 €** | 100% |

## 12. Rischi e contromisure

| Rischio | Effetto | Contromisura |
|---|---|---|
| Le suite SEO includono la visibilità AI a costo zero | prezzo sotto pressione | puntare su italiano, azioni pronte e attività locali; partner agenzie |
| Costi AI del B2B Pro (60 € su 199 €) e dei controlli manuali | margine | misurare i costi reali per controllo; limitare ricerche o assistenti per piano |
| Risposte AI molto variabili (40-60% al mese, dato Profound) | il cliente vede oscillazioni e perde fiducia | ripetizioni nello stesso controllo; spiegare la tendenza, non il singolo numero |
| Abbandono alto delle piccole attività | tetto all'MRR | report mensile con le azioni fatte e il loro effetto; piano annuale con sconto |
| Termini d'uso dei fornitori AI sull'interrogazione automatica | blocco del servizio | usare solo API ufficiali (già così); verificare i termini di ogni fornitore (soggetto alle regole locali e contrattuali) |
| Dati personali nei profili | privacy | archivio in UE, minimo indispensabile; privacy da far verificare a un legale |

## Appendice · Fonti

- Istat, Annuario statistico italiano 2025, cap. 14 "Imprese" (dati 2023): https://www.istat.it/storage/ASI/2025/capitoli/C14.pdf
- Istat, Imprese e ICT, anno 2025: https://www.istat.it/comunicato-stampa/imprese-e-ict-anno-2025/
- L'Adige, 16/10/2026, dati Osservatorio IA di V. Cosenza su Audicom: https://www.ladige.it/tecnologia/chatgpt-piu-usata-da-italiani-ma-cresce-gemini-ed-e-prima-su-mobile-tu9kzt4r
- Anthropic, prezzi API (Haiku 5.5, Sonnet 5.5, ricerca web), letto il 7/12/2026: https://platform.claude.com/docs/en/about-claude/pricing
- Peec AI, prezzi, letto il 7/12/2026: https://www.peec.ai/pricing
- Otterly.ai, piani, letto il 7/12/2026: https://help.otterly.ai/pricing-of-otterlyai
- Dati del sito (Semrush/HubSpot, Muck Rack/Agenda Digitale, Profound/Trustmary): link in `lib/site.ts`
- Dati interni: Supabase progetto `siti-vendita` (tabelle `accounts`, `demo_runs`, `leads`), foglio "Pipeline vendite", letti il 7/12/2026
