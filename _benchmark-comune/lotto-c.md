# Benchmark comune — Lotto C: gallerie curate (tipografia e motion)

Serve a tre progetti: **inordine** (automazione ordini B2B, tecnico-preciso), **dichiaro** (documentazione PPWR, documentale-affidabile), **citato** (visibilità nelle AI, editoriale su fondo scuro). Nessuno dei tre ha ancora un `01-brief.md`: il lotto si basa sui `00-ricognizione.md`.

## Note di metodo
- **Fonti verificate:** Typewolf Site of the Day (archivio pagine 1-4, schede dei singoli siti), Awwwards (schede SOTD), Fonts In Use (scheda via mirror news.abstractfonts.com).
- **Godly:** `godly.website` oggi reindirizza a `recent.design` (verificato col browser), un feed di post che non permette di risalire alle schede dei siti: non l'ho potuto usare come fonte. Fonts In Use, aperto col browser, dava 404 sulle pagine di settore.
- **Siti scartati:** gradient.ai (Typewolf SOTD 26/06/2025) era irraggiungibile ("upstream connect error"); Tiller (Awwwards) è solo Nominee ed è un'agenzia; Cyera è tenuto solo come controesempio.
- **Come ho guardato:** il browser a 1440px (screenshot e albero accessibile) per Speakeasy ed Every; per gli altri le schede delle gallerie e WebFetch (che restituisce solo il testo, senza CSS né script). **Screenshot a 390px non fatti** per nessun sito. Le librerie JS non sono state rilevate su nessun sito: WebFetch non vede gli script, quindi resta "non verificato".
- La ricerca si è interrotta per un limite d'uso degli strumenti web. Le schede 5-8 hanno quindi meno osservazioni dirette.

---

## 1. Speakeasy — https://www.speakeasy.com
Premio/fonte: Typewolf Site of the Day, 8 dic 2025 (font: Tobias, Diatype, Diatype Mono) · Settore: infrastruttura AI per aziende (gateway MCP, governance degli agenti). Software B2B.
**Progetto che ne beneficia di più: inordine** (in secondo luogo dichiaro, per la sezione conformità).

**Perché vince (in 2 righe):** su una base da documentazione tecnica (griglia a filo, etichette mono) mette un titolo serif chiaro e quasi letterario. Al posto delle foto usa una "texture di caratteri" ASCII che si anima.

| Area | Osservazione concreta |
|---|---|
| Tipografia | H1 "Securely scale / your AI." in serif **peso light** (Tobias secondo Typewolf), circa 90px a 1440, interlinea stretta, solo maiuscola iniziale e punto finale. Sottotitolo in grotesk light grigio, circa 22px. **Mono maiuscolo con tracking largo** su eyebrow ("■ NEW SPEAKEASY AND TAILSCALE…"), CTA ("DEPLOY FOR FREE >", "TALK TO US") ed etichette. Tre famiglie con ruoli netti: serif = voce, grotesk = spiegazione, mono = sistema. |
| Colore | Fondo bianco/grigio chiarissimo, testo quasi nero, grigi per il secondario. Unico colore: **una riga arcobaleno di pochi px** in cima alla pagina, ripresa nel bordo del bottone "Talk to us" e nel banner cookie. Hex non estratti. Nel footer c'è un selettore di tema system/light/dark. |
| Layout | Hero a due colonne: testo a sinistra, immagine ASCII a destra che esce dal margine. Fascia loghi in una **griglia a filo da 1px con crocette "+" agli incroci** e due righe con etichetta ("The biggest companies" / "The fastest startups"). Sezioni: 3 card di prodotto → integrazioni divise per categoria → citazione → diagramma a due percorsi → 4 passi numerati con un visual collegato → 3 numeri grandi (100%, 60K, 200%), ciascuno attribuito a un cliente → conformità (EU AI Act, ISO 42001, NIST) → FAQ → chiusura in due righe ("AI everywhere. / Control here."). |
| Motion | **Blocchi di caratteri (x v · -) che cambiano nel tempo**: in due letture a ~10 s di distanza le stringhe erano diverse, quindi c'è un'animazione "scramble". Nel pannello dei 4 passi il visual è passato da sola la tabella "Groups" di Okta a sola la tabella "Servers" senza che cliccassi: i passi si alternano da soli (cambio automatico osservato; curva e durata non verificate). Nell'H1 c'è una copia SVG del testo, probabilmente per un effetto di rivelazione (non verificato a vista). Scroll fluido e parallax non verificati. |
| Immagini | Nessuna foto. Mano disegnata con caratteri ASCII e scudo di conformità fatto di `*===++::`. **I mockup di prodotto sono ricostruiti in HTML**: tabelle, terminale con `claude -p "Reconcile yesterday's Stripe payouts…"`, righe di stato ("Verified", "Routed", "Allowed"). |
| Copy/UX | Titoli brevi e dichiarativi con il punto. CTA doppia: "Deploy for free" e un secondo bottone che copia il prompt di installazione da dare al proprio agente. In basso a destra resta fisso un bottone "**AGENT VIEW**" (immagino una versione della pagina per gli agenti, non verificato). Il banner cookie ha "Decline" in evidenza. |
| Tecnica | Librerie non verificate. Su mobile non verificato. |

**Mossa trasferibile al nostro brief:** per inordine, adottare il trio serif light + grotesk + mono e la griglia a filo con crocette, così il "registro ben tenuto" diventa letterale. La mossa più forte è il **mockup HTML con righe di stato che cambiano da sole** (email → righe abbinate → "Verificato / Da confermare") al posto del mockup statico. La texture ASCII si può rifare con caratteri di codici articolo (SKU, quantità) che si riordinano. Per dichiaro: la sezione conformità con le norme in card e le "prove" accanto (qui SOC 2) corrisponde al loro "fascicolo".
**Da non imitare:** la riga arcobaleno (identità di Speakeasy), i loghi di clienti (vietato inventarli). I blocchi scramble vanno fermati con `prefers-reduced-motion` e non devono comparire nel testo leggibile dagli screen reader (sul sito finiscono nell'albero accessibile come stringhe senza senso: è un difetto).

---

## 2. Every — https://every.to
Premio/fonte: Typewolf Site of the Day, 28 set 2025 (font: Signifier, Switzer) · Settore: media e prodotti AI (newsletter, app, consulenza).
**Progetto che ne beneficia di più: citato.**

**Perché vince (in 2 righe):** un giornale su fondo nero. Il serif da libro è reso unico da **una maiuscola corsiva calligrafica sostituita a una lettera iniziale** in ogni titolo.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Testata "EVERY" in serif maiuscolo, centrata tra due filetti orizzontali, con la **E centrale in corsivo calligrafico**. Titoli degli articoli in serif (Signifier secondo Typewolf) a peso regolare, dove una iniziale diventa capolettera calligrafica: "𝒰ltimate", "𝒟irector", "𝒩eed", "𝒮aaSpocalypse". Dati (data, sezione, autore) in sans maiuscolo piccolo (Switzer secondo Typewolf): "DEC 4, 2026 IN GUIDES". Titolo principale centrato, circa 40px a 1440. |
| Colore | Fondo **nero pieno**, testo bianco. Accenti solo nelle illustrazioni (giallo saturo, blu, rosa) e nel bottone "Subscribe" azzurro chiaro, ripreso dalla barra promozionale in alto. Hex non estratti. |
| Layout | Griglia da quotidiano a 3 colonne (articoli secondari / apertura grande / "RECENT ESSAYS"), con **separatori verticali tratteggiati** e filetti orizzontali a puntini. Poi rubriche tematiche ("Dispatches From the Frontiers of AI", "Putting AI to Work"…), colonnisti, podcast, CTA consulenza, newsletter nel footer ("What Comes Next"). |
| Motion | Non verificato. Ho visto solo un pannello fisso "Explore the Every universe" in basso a destra, con icone che sono glifi calligrafici. |
| Immagini | Illustrazioni a **incisione/retino in bicromia** (ritratto inciso su fondo giallo, busti classici con macchine e schermi): un collage tra antico e tecnologico, coerente su tutto il sito. |
| Copy/UX | Titoli lunghi da articolo, spesso domande. Pochi bottoni, tutto è un link. |
| Tecnica | Librerie non verificate. Su mobile non verificato. |

**Mossa trasferibile al nostro brief:** per citato, che usa già Instrument Serif con corsivo ambra su fondo scuro: trattare la pagina come **un'edizione** (testata, data, colonne con filetti tratteggiati), coerente con "le AI citano le fonti". Prendere l'idea di **un solo segno tipografico ricorrente** usato in modo sistematico: per Citato potrebbe essere il nome dell'attività in corsivo ambra dentro le risposte AI simulate, o le virgolette di citazione come glifo-firma. I filetti tratteggiati sono economici e danno subito l'aria da "giornale".
**Da non imitare:** la densità da portale di notizie (Citato è una landing di vendita con un solo obiettivo, l'audit). Le illustrazioni incise richiederebbero immagini generate, che non hanno budget. La capolettera calligrafica non c'è nei font del progetto: Instrument Serif ha il corsivo ma non i swash (non verificato).

---

## 3. Shopify Editions | Summer '24 — https://www.shopify.com/editions/summer2024
Premio/fonte: Awwwards Site of the Day, 4 gen 2025 (7.27/10; Developer Award 7.24), Shopify Design · Settore: piattaforma e-commerce, pagina dei rilasci di prodotto.
**Progetto che ne beneficia di più: inordine** (racconto di funzioni di prodotto). In secondo luogo citato (fondo nero).

**Perché vince (in 2 righe):** **una parola gigante come hero** ("UNIFIED", bianco su nero, larga quanto la pagina), con sopra sfere di vetro 3D che contengono frammenti di interfaccia. Poi più di 150 novità raccontate con oltre 75 grafiche e video interattivi.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Dalla miniatura su Awwwards: "UNIFIED" in sans maiuscolo bianco a tutta larghezza; nav e testi piccolissimi e discreti. Famiglie non verificate. |
| Colore | Fondo nero. Bianco per la parola, viola e ciano nelle sfere. CTA a pillola rosa "Scroll to explore 150+ updates". Hex non estratti. |
| Layout | H1 "Shopify Editions Summer '24", payoff "Meet the most intuitive, most powerful, most unified Shopify yet." Poi "Top 10", un'introduzione, una sezione per funzione ("A new, unified home for markets", "Split shipping in checkout", "Get more done, powered by AI", "All new analytics"…). |
| Motion | Gli elementi premiati da Awwwards sono tutti video di motion: **Hero Animation, Hero Transition, Product Demo (animation), Layout, Navigation, pagina 404**. Tag: Animation, Video, 3D, Interaction Design, Microinteractions. Sul sito non l'ho guardato di persona. |
| Immagini | Sfere 3D in vetro che contengono prodotti, interfacce e ritratti. Video dimostrativi di prodotto. |
| Copy/UX | Titoli di funzione brevi e descrittivi; CTA "Start for free". Navigazione "All Editions" e ricerca dentro la pagina. |
| Tecnica | Librerie non verificate (WebFetch non vede gli script). È una pagina molto pesante (75+ grafiche). Su mobile non verificato. |

**Mossa trasferibile al nostro brief:** per inordine, la parte "come funziona" e le funzionalità come **sequenza di demo animate brevi, una per funzione**, ognuna costruita in HTML/CSS (niente video): email in arrivo, codice abbinato, ordine esportato verso Danea/TeamSystem. La parola-hero può diventare **un dato o un verbo** composto molto grande (es. il numero di righe d'ordine lette) se il brief vuole un hero tipografico.
**Da non imitare:** le sfere 3D e il peso della pagina (sproporzionati per una PMI e per lo stack senza librerie di animazione). Il formato "150 novità" non si applica.

---

## 4. OpenAI (restyling 2023) — https://openai.com
Premio/fonte: Fonts In Use, "OpenAI website", pubblicato il 2 mar 2023 (restyling del sito del 28 feb 2023) · Settore: AI.
**Progetto che ne beneficia di più: dichiaro** (testi lunghi e affidabili). Anche citato (tema AI).

**Perché vince (in 2 righe):** ha sostituito Charter e Colfax con **una superfamiglia coerente di Klim**: serif per la ricerca, grotesk per il blog, mono per il codice. Il **tipo di contenuto decide il font**.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Secondo Fonts In Use: **Signifier** come testo dei paper di ricerca, **Söhne** per i post del blog, **Söhne Mono** per il codice. La scheda mostra anche l'hero della home e un motivo a fasce in fondo al footer. |
| Colore | Non verificato. |
| Layout | Non verificato (la scheda cita solo l'hero e il motivo a fasce del footer). |
| Motion | Non verificato. |
| Immagini | Non verificato. |
| Copy/UX | Non verificato. |
| Tecnica | Il sito attuale (dic 2026) può essere cambiato rispetto al 2023: non verificato. |

**Mossa trasferibile al nostro brief:** per dichiaro, **assegnare il font in base al tipo di documento**: serif (Fraunces) per i testi normativi e le guide lunghe, Geist per l'interfaccia, **Geist Mono per riferimenti normativi, codici articolo e date di scadenza** (es. "Reg. (UE) 2025/40, art. …"). Così il mono diventa "dato verificabile" e non solo decorazione. La stessa logica vale per citato: mono per JSON-LD e frammenti tecnici, serif per le risposte AI.
**Da non imitare:** nulla da copiare visivamente: la scheda copre solo la logica tipografica.

---

## 5. Loti AI — https://www.lotiai.com
Premio/fonte: Typewolf Site of the Day, 2 apr 2025 (font: GT Super, GT America) · Settore: AI per proteggere l'immagine di una persona (rilevamento e rimozione di deepfake e usi non autorizzati).
**Progetto che ne beneficia di più: citato** (stesso tema: "cosa dice la rete/AI di te").

**Perché vince (in 2 righe):** un serif display molto contrastato (GT Super) parla con tono umano di un prodotto tecnico. L'hero rende il servizio con una frase-promessa e un'azione binaria ("You decide what stays").

| Area | Osservazione concreta |
|---|---|
| Tipografia | GT Super (serif display ad alto contrasto) + GT America (grotesk), secondo Typewolf. Dimensioni e pesi non verificati. |
| Colore | Non verificato. |
| Layout | Sequenza (da WebFetch): "Celebrity protection, now for everyone." → "We scan the internet every day." / "You decide what stays." (con le etichette "Allow" / "Remove") → "The leading AI platform for likeness and IP protection." → stampa ("Featured in Leading Newsrooms") → sostenitori → "Who is Loti for?" con **tre pubblici** (Everyone / Public Figures / IP) → FAQ "We're here to help." → chiusura "Your identity belongs to you." |
| Motion | Non verificato. Le etichette "Allow/Remove" fanno pensare a un mockup interattivo o animato (da confermare a vista). |
| Immagini | Non verificato. |
| Copy/UX | CTA: "Get started", "Book a demo", "Start a free account", "Demo for public figures". Un piano gratuito come ingresso, come l'audit gratuito di Citato. |
| Tecnica | Non verificato. |

**Mossa trasferibile al nostro brief:** per citato, **due frasi brevi che si rispondono** nell'hero o subito sotto ("Ogni settimana chiediamo alle AI di te." / "Tu decidi cosa correggere."). Poi una **micro-interazione binaria** dentro il mockup (fonte citata: "corretta / da correggere"). La sezione "Who is Loti for?" con tre pubblici coincide con i tre profili di Citato (locale / brand / B2B): conferma che la struttura regge, ma va risolta tipograficamente e non con 3 card uguali.
**Da non imitare:** la stampa e i sostenitori (Citato non ne ha, vietato inventarli). Il tono "celebrity" è fuori target.

---

## 6. Delphi — https://www.delphi.ai (oggi reindirizza a https://www.delphi.co)
Premio/fonte: Typewolf Site of the Day, 14 mag 2025 (font: Martina Plantijn, Inter) · Settore: AI, "cloni digitali" o prospettive di esperti.
**Progetto che ne beneficia di più: citato.** In secondo luogo dichiaro (serif da libro autorevole).

**Perché vince (in 2 righe):** abbina un serif da libro classico (Martina Plantijn, di Klim) all'Inter, il grotesk più neutro che esista. Il prodotto AI sembra così una biblioteca e non un gadget (lettura basata sui font; visual non verificato).

| Area | Osservazione concreta |
|---|---|
| Tipografia | Martina Plantijn + Inter (Typewolf). Il resto non è verificato. |
| Colore | `theme-color` **#1e1e1d** (quasi nero caldo), rilevato con WebFetch sul sito attuale. |
| Layout | Il sito attuale (delphi.co): H1 "Get perspectives from people who get it" → "Quick start" → "Dive deeper" → "Popular Delphis" → "Trending perspectives" → footer. **Probabilmente non è più la versione premiata** (dominio e prodotto cambiati). |
| Motion | Non verificato. |
| Immagini | Non verificato. |
| Copy/UX | CTA "Explore Perspectives", "Ask an Expert". |
| Tecnica | Non verificato. |

**Mossa trasferibile al nostro brief:** il quasi-nero caldo (#1e1e1d) al posto del nero puro è un riferimento per il fondo di citato, che oggi è #0e1311 tinto verde: utile se il brief vuole un fondo più "carta di notte" che "terminale". L'abbinamento serif classico + grotesk neutro conferma la scelta attuale di Citato (Instrument Serif + Geist).
**Da non imitare:** non usarlo come riferimento visivo finché non si vede la versione premiata (oggi il sito è diverso).

---

## 7. Daylight — https://www.daylight-health.com
Premio/fonte: Typewolf Site of the Day, 14 dic 2025 (font: Grenette, Styrene) · Settore: sanità (programmi di cura per psichiatria, psicologia, medicina di base e salute femminile). **Non è software**: lo tengo per il tono.
**Progetto che ne beneficia di più: dichiaro.**

**Perché vince (in 2 righe):** dalla miniatura su Typewolf: un serif morbido e caldo (Grenette) su un pannello pesca/arancio. **Illustrazioni a tratto da cancelleria** (libri, calendario, pianta) poggiate su una linea di base. Comunica "dati clinici" senza freddezza.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Titolo "By the Numbers" in serif morbido (Grenette secondo Typewolf), grande e centrato; testo in Styrene (grotesk geometrico), centrato. |
| Colore | Pannello pesca/arancio caldo, testo scuro, illustrazione al tratto scura. Hex non estratti. |
| Layout | Sezione-pannello con l'illustrazione su un filetto orizzontale, poi titolo e paragrafo. Il resto non è verificato (sito non aperto). |
| Motion | Non verificato. |
| Immagini | **Illustrazioni a tratto monocromatiche** di oggetti d'ufficio (libri, calendario con una data segnata, pianta), sedute su una riga come su uno scaffale. |
| Copy/UX | "Proven care, powerful results…", tono rassicurante e basato sui dati. Il resto non è verificato. |
| Tecnica | Non verificato. |

**Mossa trasferibile al nostro brief:** per dichiaro (carta calda #f7f3ec, kraft #9a4a1c), le **illustrazioni a tratto di oggetti d'archivio** (raccoglitore, faldone, calendario delle scadenze PPWR, timbro) poggiate su un filetto, disegnate in **SVG nel codice** e non generate: costo zero, coerenti con il "fascicolo". Il pannello colorato per la sezione numeri o scadenze è un modo per rompere la griglia uguale degli altri due siti.
**Da non imitare:** il registro sanitario e il colore pesca (dichiaro ha già il kraft).

---

## 8. Cyera AI Guardian — https://secure-the-unknown.cyera.com
Premio/fonte: Awwwards Site of the Day, 11 nov 2026 (7.52/10; Developer Award 7.84), Active Theory · Settore: sicurezza dei dati e dell'AI (software B2B), microsito di campagna.
**Progetto che ne beneficia di più: citato** (solo per il copy; **controesempio** per il resto).

**Perché vince (in 2 righe):** un gioco WebGL in cui si pilota una navicella su tre "pianeti" della sicurezza AI, con mini-giochi (descrizione di Awwwards). Il concetto di prodotto diventa un'esperienza.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Dalla miniatura: headline in sans, centrata, in tre frasi brevi: "Know Your Data. Control Your AI. Secure the Unknown." Famiglie non verificate. |
| Colore | Palette registrata da Awwwards: **#441363, #6D2D93** (viola). |
| Layout | Hero a tutto schermo con una scena 3D; un'unica CTA "Begin Your Mission". |
| Motion | Elementi premiati: Introduction (hero), Planet Exploration (scroll), Constellation/Navigation/Defense Challenge (interazione). È WebGL. |
| Immagini | 3D in tempo reale (asteroidi, pianeti, cristalli). |
| Copy/UX | Tre imperativi di 2-3 parole. Tag Awwwards: Business & Corporate, Startups, UI design, WebGL. |
| Tecnica | WebGL (tag Awwwards). Peso e resa su mobile non verificati. |

**Mossa trasferibile al nostro brief:** solo la **headline in tre frasi brevi e parallele**. Per citato: "Scopri cosa dicono le AI. Correggi le fonti. Fatti citare." Per inordine il ritmo funziona allo stesso modo.
**Da non imitare:** tutto il resto. È un esperimento 3D che non rientra nel brief, lo stack non ha librerie WebGL, e una PMI italiana che cerca un gestionale o un audit non vuole "giocare".

---

## Pattern del lotto
1. **Il trio serif + grotesk + mono con ruoli fissi** ritorna in 6 siti su 8 (Speakeasy, OpenAI, Every, Delphi, Loti, Daylight). Il serif è quasi sempre **di peso light o da libro, non bold**; il mono porta i dati e le etichette di sistema. Tutti e tre i progetti hanno già questi ingredienti (Geist, Geist Mono, Fraunces/Instrument Serif): la differenza la fanno i ruoli rigidi e i pesi leggeri.
2. **La tipografia fa da immagine**: caratteri ASCII animati (Speakeasy), capolettera calligrafiche e testata (Every), una parola gigante come hero (Shopify). Nessuno dei siti software osservati da vicino usa foto stock. Va bene per progetti senza budget immagini.
3. **I mockup di prodotto sono in HTML e cambiano stato da soli** (passi a cambio automatico e righe di stato in Speakeasy, "Allow/Remove" in Loti, 75+ grafiche interattive in Shopify). Il motion racconta il prodotto, non decora.
4. **La struttura resta visibile**: filetti da 1px, crocette agli incroci (Speakeasy), separatori tratteggiati da giornale (Every). Il chiaro e preciso va su inordine e dichiaro, lo scuro editoriale su citato.
5. **Ripartizione per progetto:** inordine → Speakeasy e Shopify Editions; dichiaro → OpenAI (font per tipo di documento), Daylight (illustrazioni a tratto), sezione conformità di Speakeasy; citato → Every (riferimento principale), Loti, Delphi, il copy di Cyera.
