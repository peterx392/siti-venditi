# Benchmark — Lotto B: stesso tono, settori diversi

Ricercatore filone B · 6 dicembre 2026 · riferimento: `01-brief.md` (fascicolo aperto sul tavolo dell'ufficio qualità; verificabile, ordinato, concreto)

## Limiti di questa ricerca (da leggere prima delle schede)

- **Browser non disponibile** in questa sessione ("no browser window is left"): nessuno screenshot a 1440/390, nessuna osservazione di scroll, hover o transizioni.
- **WebFetch esaurito** dopo i primi controlli sulle pagine premio (limite orario, ripristino alle 05:50). Il proxy della sandbox blocca `curl` verso tutti i siti (403), quindi **non è stato possibile leggere HTML e CSS dei siti analizzati**.
- **Cosa è verificato:** il premio di ciascun sito, da pagine premio lette (Awwwards, CSSDA, CSCS, European Design Awards) o da più fonti stampa concordi (GOV.UK).
- **Cosa non è verificato:** font, colori, librerie, layout e motion. Dove scrivo qualcosa su questi punti lo segnalo come **"da memoria / documentazione pubblica nota, non riverificato oggi"**. Sono ipotesi da controllare, non dati estratti. Altrove scrivo "non verificato".
- **Pagine da aprire con il browser** (per completare le schede): elenco in fondo al file.

---

## 1. GOV.UK — https://www.gov.uk
Premio/fonte: **Designs of the Year 2013, Design Museum di Londra (vincitore assoluto)**, verificato su più fonti: comunicato gov.uk, blog GDS, Dezeen, Design Week, Wallpaper, 16-17 aprile 2013. È un premio vecchio, accettabile per il filone B perché il brief cita GOV.UK come modello. · Settore: servizi pubblici digitali / design system

**Perché vince (in 2 righe):** l'autorevolezza viene dalla chiarezza e non dalla decorazione. Una sola colonna di lettura, testo grande, ogni pagina con data di aggiornamento e fonte. È il caso di scuola del "ordinato senza enfasi".

| Area | Osservazione concreta |
|---|---|
| Tipografia | *Da documentazione pubblica nota, non riverificato oggi:* un solo carattere di marca (GDS Transport) in due pesi (regular e bold). Corpo del testo grande (19 px su desktop). Titoli in bold senza corsivi né maiuscolo decorativo. Le cifre e le date sono parte del testo, non elementi grafici. |
| Colore | *Da memoria, non riverificato:* testo quasi nero (#0b0c0c) su bianco, link blu (#1d70b8), focus giallo (#ffdd00) con sottolineatura nera. Gli altri colori sono riservati ai tag di stato. Non c'è un colore "di marca" usato come decorazione. |
| Layout | *Da documentazione pubblica nota:* griglia a due terzi più un terzo, con il contenuto nei due terzi e i link correlati nel terzo. Colonna di testo stretta. Riquadri "inset text" con bordo sinistro spesso per le note. Non verificato a 1440 e 390 px in questa sessione. |
| Motion | Quasi assente per scelta (da documentazione nota). Non verificato. |
| Immagini | Quasi nessuna: il contenuto è testo, tabelle ed elenchi. Non verificato oggi. |
| Copy/UX | *Da documentazione pubblica nota:* titoli brevi e operativi ("Controlla se…", "Richiedi…"). Metadati "Pubblicato il / Aggiornato il" in testa alle pagine di contenuto. Componenti chiave per noi: **summary list** (righe chiave → valore → "Modifica"), **task list** con stati testuali per riga e **tag** di stato. |
| Tecnica | Non verificato in questa sessione. |

**Mossa trasferibile al nostro brief:** riprendere la **task list con stato testuale per riga**, cioè l'equivalente di "Documento → presente / da chiedere / da verificare" del fascicolo SCT-6040, e la **summary list** per la scheda dell'articolo. Mettere sotto ogni titolo normativo una riga di metadati del tipo "Fonte: Reg. UE 2025/40 · verificato al …", come fa GOV.UK con "Aggiornato il". La serietà diventa una proprietà della struttura, non dello stile.
**Da non imitare:** l'aspetto da modulo pubblico, che è troppo neutro per un prodotto che si vende. Manca la nota calda della carta e del kraft che il brief vuole preservare, e un sito commerciale ha bisogno di una gerarchia di CTA che GOV.UK volutamente non ha.

---

## 2. Rijksmuseum Collection Online — https://www.rijksmuseum.nl/en/collection
Premio/fonte: **European Design Awards 2025, Gold** (pagina premio letta: agenzia Fabrique per brand, design e interazione, Q42 per lo sviluppo). Inoltre, dagli URL dei risultati di ricerca, non aperti: **Webby 2025, Features & Design → Best User Interface** e una voce ADCN. · Settore: museo / catalogo di collezione

**Perché vince (in 2 righe):** secondo la pagina EDA trasforma un archivio di centinaia di migliaia di oggetti in uno strumento di ricerca. Ci sono la ricerca, l'"Art Explorer" e la raccolta personale degli oggetti salvati. Dalla stessa fonte: oltre 250.000 utenti e 6.000 account nelle prime sei settimane dopo il lancio del 27 novembre.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Non verificato. |
| Colore | Non verificato. |
| Layout | Non verificato. *Da memoria, non riverificato:* ogni oggetto ha un numero d'inventario (es. SK-C-5) che compare nella scheda insieme a metadati strutturati (autore, data, materiale, dimensioni). |
| Motion | Non verificato. |
| Immagini | Foto degli oggetti in alta risoluzione (fonte EDA: piattaforma di ricerca della collezione). Trattamento non verificato. |
| Copy/UX | Fonte EDA: ricerca nella collezione, strumento "Art Explorer" per scoprire opere, account per salvare i preferiti. |
| Tecnica | Sviluppo Q42 (fonte EDA). Librerie non verificate. |

**Mossa trasferibile al nostro brief:** la **scheda catalografica** come unità del sito. Il codice articolo (SCT-6040) fa da "numero d'inventario": è in mono, sta in alto e si può citare. Sotto ci sono i campi descrittivi in righe. È lo stesso schema "oggetto → codice → metadati → fonti" del fascicolo PPWR.
**Da non imitare:** la scala (navigazione per scoperta, account, preferiti). Il nostro visitatore deve capire in 10 secondi e arrivare alla demo, non esplorare.

---

## 3. UNESCO — Virtual Museum of Stolen Cultural Objects — URL del sito non verificato (pagine premio e stampa lette, sito non aperto)
Premio/fonte: **Awwwards Site of the Day (7,4/10) + Developer Award (7,11/10)**, dalla pagina Awwwards letta, data non indicata. Dagli URL dei risultati di ricerca, non aperti: caso studio Makemepulse con DDB Paris, architettura virtuale di Diébédo Francis Kéré (Dezeen, novembre 2025), messa online a fine settembre 2025 (The Art Newspaper). D&AD ha una voce d'archivio sul progetto, livello del premio non verificato. · Settore: istituzione culturale / archivio di oggetti mancanti

**Perché vince (in 2 righe):** secondo la descrizione Awwwards, rende visibile **un'assenza**. È un museo di oggetti rubati il cui scopo dichiarato, dal titolo Smithsonian nei risultati, è che la collezione si riduca e non cresca.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Non verificato. |
| Colore | Non verificato. |
| Layout | Non verificato. |
| Motion | Non verificato. Il Developer Award e l'architettura virtuale fanno pensare a un'esperienza 3D (ipotesi). |
| Immagini | Non verificato. La descrizione Awwwards cita l'uso dell'AI per "trasformare l'assenza" degli oggetti in uno spazio. |
| Copy/UX | Concept espresso in una frase: la memoria di ciò che manca. Testi del sito non verificati. |
| Tecnica | Pagina Awwwards: sezione "Technologies & Tools" vuota. Non verificato. |

**Mossa trasferibile al nostro brief:** **il vuoto come contenuto**. Il brief chiede di "indicare con onestà i vuoti": il documento mancante merita la stessa dignità grafica di quello presente, ad esempio una riga del fascicolo con il campo vuoto tratteggiato e un'etichetta testuale "da chiedere a: fornitore X". Non va nascosto e non va trasformato in un allarme rosso.
**Da non imitare:** l'esperienza immersiva o 3D, se confermata. È fuori dai vincoli (nessuna libreria di animazione) e dal tono, e il tema drammatico (traffico illecito) non va trasferito: da noi il vuoto è una pratica d'ufficio, non una perdita.

---

## 4. CSCS Annual Report 2023 — https://report2023.cscs.ch
Premio/fonte: **Awwwards Honorable Mention**, annunciata dal CSCS il 12 novembre 2024 (pagina news letta). Agenzia SpotHeroz, illustrazioni di Christian Demarta. · Settore: istituzione di ricerca (Centro Svizzero di Calcolo Scientifico) / report annuale

**Perché vince (in 2 righe):** non verificato. La fonte conferma solo il premio, i crediti e l'URL. L'ipotesi da controllare è che un report istituzionale denso di dati venga reso leggibile attraverso le illustrazioni.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Non verificato. |
| Colore | Non verificato. |
| Layout | Non verificato. |
| Motion | Non verificato. |
| Immagini | Illustrazione d'autore (Christian Demarta, fonte CSCS). Stile non verificato. |
| Copy/UX | Non verificato. |
| Tecnica | Non verificato. |

**Mossa trasferibile al nostro brief:** *da confermare con il browser.* Il genere "report annuale premiato" mostra in genere come impaginare dati e fonti in una pagina web senza farli sembrare un PDF. Da qui interesserebbero l'indice, le note e il modo in cui i numeri sono collegati alla loro fonte.
**Da non imitare:** l'illustrazione d'autore, se è il cuore del sito. Non ce n'è il budget e il brief vuole un visual costruito in HTML/CSS con documenti e codici.

---

## 5. Eladio Dieste — https://www.eladiodieste.com
Premio/fonte: **CSS Design Awards, Website of the Day, 29 ottobre** (pagina "WOTD award winners" letta; anno non scritto, la pagina indica il 2026). Esiste anche una pagina Awwwards `/sites/eladio-dieste`, con premio non verificato. · Settore: probabilmente archivio o fondazione dell'opera dell'ingegnere uruguaiano Eladio Dieste (inferito dal nome, non verificato)

**Perché vince (in 2 righe):** non verificato (sito non aperto).

| Area | Osservazione concreta |
|---|---|
| Tipografia | Non verificato. |
| Colore | Non verificato. |
| Layout | Non verificato. |
| Motion | Non verificato. |
| Immagini | Non verificato. |
| Copy/UX | Non verificato. |
| Tecnica | Non verificato. |

**Mossa trasferibile al nostro brief:** non valutabile senza aprire il sito. Interessa perché un archivio d'opera di un costruttore (mattoni, materiali, schede di progetto) sta a metà tra il "catalogo tecnico" e l'"archivio" del brief.
**Da non imitare:** non valutabile.

---

## 6. Painted Dog — https://painteddog.press
Premio/fonte: **CSS Design Awards, Website of the Day, 23 ottobre** (pagina "WOTD award winners" letta; anno non scritto, la pagina indica il 2026). · Settore: probabilmente editoria / casa editrice (inferito dal dominio `.press`, non verificato)

**Perché vince (in 2 righe):** non verificato (sito non aperto).

| Area | Osservazione concreta |
|---|---|
| Tipografia | Non verificato. |
| Colore | Non verificato. |
| Layout | Non verificato. |
| Motion | Non verificato. |
| Immagini | Non verificato. |
| Copy/UX | Non verificato. |
| Tecnica | Non verificato. |

**Mossa trasferibile al nostro brief:** non valutabile. Se è davvero un editore, interessa il trattamento di colophon, note e riferimenti bibliografici come elemento visivo.
**Da non imitare:** non valutabile.

---

## 7. The David Collection (Davids Samling, Copenaghen) — URL del sito non verificato
Premio/fonte: **Webby Awards 2023, Websites → Cultural Institutions**. Fonte: URL della pagina dei vincitori Webby trovato in ricerca, pagina non aperta: il livello (Winner o People's Voice) **non è verificato**. · Settore: museo (collezione d'arte islamica, danese e europea; descrizione da memoria)

**Perché vince (in 2 righe):** non verificato.

| Area | Osservazione concreta |
|---|---|
| Tipografia | Non verificato. |
| Colore | Non verificato. |
| Layout | Non verificato. |
| Motion | Non verificato. |
| Immagini | Non verificato. |
| Copy/UX | Non verificato. |
| Tecnica | Non verificato. |

**Mossa trasferibile al nostro brief:** non valutabile. È un museo di collezione più piccolo del Rijksmuseum: utile per vedere una scheda d'oggetto in scala PMI.
**Da non imitare:** non valutabile.

---

## Riserve (non schedate: premio o settore non confermati)
- **Fedrigoni Top Awards 2021** (cartiera, settore 3 del brief): esiste una pagina `awwwards.com/sites/fedrigoni-top-awards-2021`, ma il tipo di premio non è verificato e potrebbe essere solo una nomination. Il settore è il più vicino al pubblico (carta, stampa, cartotecnica).
- **Creative Reference Library**, `crl-2026.webflow.io`: CSSDA Website of the Day del 19 ottobre (pagina vincitori letta). Archivio di riferimenti, ma forse è una risorsa per designer e non un'istituzione: settore da verificare.
- **Point of view** (`readingstones.com`): CSSDA WOTD del 12 ottobre. Settore non verificato.

## Pagine da aprire con il browser (per l'agente principale)
Per ciascuna: home e una pagina interna (scheda oggetto o articolo), screenshot a 1440 e 390 px, scroll completo; poi estrarre font, variabili di colore e librerie.
1. https://www.gov.uk e https://design-system.service.gov.uk (summary list, task list, tag)
2. https://www.rijksmuseum.nl/en/collection e la scheda di un oggetto, ad esempio SK-C-5
3. Il sito del Virtual Museum of Stolen Cultural Objects di UNESCO (URL da https://www.makemepulse.com/case-study/unesco-virtual-museum-of-stolen-cultural-objects)
4. https://report2023.cscs.ch
5. https://www.eladiodieste.com
6. https://painteddog.press
7. Il sito di Davids Samling (URL da confermare) e https://winners.webbyawards.com/2023/websites-and-mobile-sites/general-desktop-mobile-sites/cultural-institutions/256418/the-david-collection-a-site-for-the-danish-museum-the-david-collection
8. Riserve: https://www.awwwards.com/sites/fedrigoni-top-awards-2021, https://crl-2026.webflow.io/
9. Pagine premio da rileggere: https://www.cssdesignawards.com/sites/eladio-dieste/50305/, https://www.cssdesignawards.com/sites/painted-dog/50266/, https://www.awwwards.com/sites/eladio-dieste

---

## Pattern del lotto
Pattern ricavati dai premi e dalle descrizioni verificate. Quelli visivi vanno confermati con il browser.
- **L'unità del sito è la scheda, non la sezione.** GOV.UK (summary list, task list) e Rijksmuseum (scheda oggetto con numero d'inventario) danno fiducia con un'unità ripetibile: codice → campi → stato → fonte. Per Dichiaro quell'unità è il fascicolo per codice articolo, da usare come modulo in tutta la home al posto delle card con icona.
- **Lo stato e la data sono testo, non decorazione.** In GOV.UK i metadati "pubblicato / aggiornato" e gli stati della task list sono parole, non icone o colori. È la base per i badge "presente / da chiedere / da verificare" e per il "verificato al…" accanto a ogni riferimento normativo.
- **Il vuoto è un contenuto dichiarato.** Il museo UNESCO vince mostrando ciò che manca. Da noi il documento mancante va disegnato, con una riga presente ma vuota e un'etichetta, non segnalato con un allarme.
- **Le istituzioni premiate usano la sobrietà come prova di competenza.** GOV.UK ha vinto il Design of the Year 2013 con un sito senza decorazione. Per il nostro pubblico, che diffida dei venditori di compliance, la sobrietà va trattata come un argomento di vendita.
