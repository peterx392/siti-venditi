import type { Guide } from "./types";

export const guides: Guide[] = [
  {
    slug: "automatizzare-inserimento-ordini-email-gestionale",
    seoTitle: "Automatizzare gli ordini da email al gestionale",
    title: "Come automatizzare l'inserimento degli ordini da email nel gestionale",
    description:
      "Le tre strade possibili per smettere di ricopiare gli ordini dei clienti, cosa chiedere a un fornitore e come misurare se ripaga.",
    updated: "2026-12-06",
    readingMinutes: 7,
    answer:
      "Per automatizzare l'inserimento degli ordini servono quattro passaggi: filtrare le email che contengono ordini, estrarre righe e quantità anche da PDF e foto, abbinare ogni riga al codice articolo del tuo catalogo e far confermare l'ordine a un operatore prima dell'invio al gestionale. La parte che fa la differenza è l'abbinamento al catalogo, non la lettura del PDF.",
    takeaways: [
      "Leggere un PDF è facile; trasformare \"il solito nastro\" nel codice giusto è il vero lavoro.",
      "Le strade sono tre: software enterprise, strumenti generici di estrazione, soluzioni AI collegate al tuo catalogo.",
      "La conferma umana non è un limite: è ciò che rende sicura l'automazione.",
      "Misura due numeri dal primo giorno: minuti risparmiati per ordine e righe abbinate al primo colpo.",
    ],
    sections: [
      {
        heading: "Perché l'inserimento manuale resiste ancora",
        body: [
          "Nelle PMI italiane gli ordini arrivano in mille formati: email scritte di fretta, PDF generati dal gestionale del cliente, foto di fogli, messaggi inoltrati. Ogni cliente usa le sue descrizioni e a volte i suoi codici, che non coincidono con i tuoi.",
          "Il doppio inserimento è ancora la norma in molte aziende ed è una causa frequente di errori su prezzi, quantità e dati del cliente. Non è un problema di volontà: finché gli ordini non hanno un formato standard, qualcuno deve interpretarli.",
        ],
      },
      {
        heading: "Le tre strade possibili",
        body: [
          "La prima sono i software di order management per grandi aziende, che promettono percentuali di automazione molto alte ma richiedono progetti, tempi e budget da grande impresa.",
          "La seconda sono gli strumenti generici di estrazione documentale: si configurano in fretta e trasformano un PDF in dati strutturati, ma non conoscono il tuo catalogo, quindi l'abbinamento ai codici resta a te.",
          "La terza sono le soluzioni basate su AI collegate al tuo catalogo e al tuo gestionale, pensate per le PMI: estraggono i dati e propongono direttamente il codice giusto, imparando dalle correzioni.",
        ],
      },
      {
        heading: "Cosa chiedere a un fornitore prima di firmare",
        body: ["Porta 10 ordini veri, compresi quelli più disordinati, e chiedi una prova su quelli. Poi verifica:"],
        list: [
          "Come abbina le descrizioni dei clienti ai tuoi codici, e se impara dalle correzioni.",
          "Come segnala le righe incerte e cosa propone come alternative.",
          "In che formato consegna l'ordine al tuo gestionale (API, XML, CSV) e quanti clic servono all'operatore.",
          "Dove sono archiviati i dati e se firma un contratto da responsabile del trattamento ai sensi dell'art. 28 del GDPR.",
          "Come si paga: a ordine, a volume o a utente, e cosa succede se superi le soglie.",
        ],
      },
      {
        heading: "Come capire se ripaga",
        body: [
          "Il conto è semplice: ordini al giorno × minuti per ordine × giorni lavorativi ti dà le ore spese oggi. Con 15 ordini al giorno da 6 minuti e 220 giorni lavorativi sono 330 ore l'anno.",
          "Anche con un'ipotesi prudente, cioè risparmiare il 70% del tempo perché il controllo resta, il risparmio si confronta facilmente con canone e setup. Il calcolatore nella home di Inordine fa questo conto con i tuoi numeri.",
        ],
      },
    ],
    faq: [
      {
        q: "Serve cambiare gestionale per automatizzare gli ordini?",
        a: "No. Se il gestionale non ha API, l'ordine può essere consegnato come file XML o CSV da importare con un clic.",
      },
      {
        q: "L'AI può inserire gli ordini da sola, senza controllo?",
        a: "Tecnicamente sì, ma per un distributore un codice sbagliato costa caro. È meglio partire con la conferma umana e ridurla solo sulle righe che risultano sempre corrette.",
      },
      {
        q: "Quanto tempo serve per partire?",
        a: "Con una soluzione già pronta per le PMI, di solito una o due settimane per collegare la casella, importare il catalogo e tarare l'abbinamento sui tuoi ordini.",
      },
    ],
    sources: [
      { title: "Esker: software di gestione ordini B2B", url: "https://www.esker.com/it/soluzioni/order-cash/gestione-ordini/" },
      { title: "Parseur: automazione degli ordini di lavoro da email", url: "https://parseur.com/it/caso-d-uso/elaborare-ordini-di-lavoro-edili" },
      { title: "Tom's Hardware: eliminare la doppia immissione degli ordini", url: "https://www.tomshw.it/aioperator/crm-teamsystem-zucchetti-doppia-immissione-ordini" },
      { title: "Regolamento (UE) 2016/679 (GDPR), testo ufficiale", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj" },
    ],
  },
  {
    slug: "estrarre-ordini-da-pdf-e-foto-con-ai",
    seoTitle: "Ordini da PDF e foto con l'AI: come funziona",
    title: "Estrarre ordini da PDF e foto con l'AI: come funziona e dove sbaglia",
    description:
      "Cosa fa davvero un modello AI quando legge un ordine, gli errori più comuni e come un buon sistema li intercetta prima che diventino spedizioni sbagliate.",
    updated: "2026-12-06",
    readingMinutes: 6,
    answer:
      "Un modello AI legge PDF, foto e testo libero e restituisce dati strutturati (cliente, righe, quantità, date). Sbaglia soprattutto su unità di misura, taglie e varianti mancanti, codici del cliente diversi dai tuoi e date senza anno. Un sistema affidabile non li nasconde: assegna a ogni riga un livello di confidenza e chiede conferma dove serve.",
    takeaways: [
      "I modelli attuali leggono bene anche PDF scansionati e foto, non solo testo.",
      "Gli errori tipici sono prevedibili: unità, taglie, varianti, codici del cliente, date.",
      "La confidenza per riga trasforma l'errore silenzioso in una domanda esplicita.",
      "Lo storico ordini del cliente è il miglior alleato dell'abbinamento.",
    ],
    sections: [
      {
        heading: "Da OCR a comprensione del documento",
        body: [
          "Il vecchio OCR trasformava un'immagine in testo, ma poi serviva una regola per ogni layout. I modelli AI di oggi leggono direttamente il documento e capiscono che \"2 cartoni del solito da 23\" è una riga d'ordine con quantità, unità e una descrizione da interpretare.",
          "Il risultato è un oggetto strutturato, per esempio cliente, riferimento, data di consegna e righe, che un software può confrontare con il catalogo e inviare al gestionale.",
        ],
      },
      {
        heading: "Gli errori più comuni",
        body: ["Ecco dove anche un buon modello inciampa, e perché:"],
        list: [
          "Unità di misura: il cliente ordina \"2 cartoni\", tu vendi a rotolo, o viceversa.",
          "Taglie e varianti mancanti: \"guanti nitrile\" senza taglia, \"reggia verde\" senza larghezza.",
          "Codici del cliente: il PDF riporta i codici del suo gestionale, non i tuoi.",
          "Riferimenti impliciti: \"il solito\", \"come l'ultima volta\".",
          "Date ambigue: \"entro venerdì 13\" senza mese o anno.",
        ],
      },
      {
        heading: "Come un buon sistema li intercetta",
        body: [
          "Primo, l'abbinamento non si fa solo sulla descrizione: si usano anche lo storico degli ordini di quel cliente e un dizionario di alias che cresce con le correzioni.",
          "Secondo, ogni riga ha un livello di confidenza. Le righe sicure passano, quelle incerte mostrano alternative e la domanda da fare al cliente.",
          "Terzo, i codici proposti vengono sempre verificati contro il catalogo reale: un codice che non esiste non può arrivare al gestionale.",
        ],
      },
    ],
    faq: [
      {
        q: "L'AI legge anche ordini scritti a mano?",
        a: "Sì, se la foto è leggibile. La confidenza sarà più bassa e la conferma dell'operatore conta ancora di più.",
      },
      {
        q: "Cosa succede ai documenti caricati?",
        a: "Dipende dal fornitore. Chiedi dove vengono archiviati, per quanto tempo e se sono usati per addestrare modelli.",
      },
    ],
    sources: [
      { title: "Parseur: estrazione automatica da email, PDF e scansioni", url: "https://parseur.com/it/caso-d-uso/elaborare-ordini-di-lavoro-edili" },
      { title: "Esker: 5 modi per migliorare la gestione degli ordini con l'AI", url: "https://www.esker.com/it/blog/customer-experience/migliorare-gestione-ordini-ai" },
    ],
  },
  {
    slug: "danea-easyfatt-importare-ordini",
    seoTitle: "Danea Easyfatt: importare gli ordini",
    title: "Danea Easyfatt: come importare gli ordini senza ricopiarli",
    description:
      "Le opzioni di importazione degli ordini in Easyfatt, i limiti da conoscere e come collegarle a un sistema che legge gli ordini dalle email.",
    updated: "2026-12-06",
    readingMinutes: 5,
    answer:
      "In Danea Easyfatt gli ordini si possono importare da un file XML (dal menu Documenti, Ordini, Utilità) e, nelle edizioni con integrazione e-commerce, scaricare da un indirizzo web con il pulsante dedicato. L'operazione non si può programmare in automatico: serve un clic dell'operatore. Un sistema come Inordine prepara gli ordini nel formato giusto, così quel clic sostituisce minuti di copiatura.",
    takeaways: [
      "Easyfatt importa ordini da file XML e, nelle edizioni con e-commerce, da un indirizzo web.",
      "L'importazione non è schedulabile: resta un clic manuale.",
      "Il collo di bottiglia non è l'import, ma trasformare email e PDF in un file pulito con i codici giusti.",
      "Verifica sempre quali funzioni include la tua edizione di Easyfatt.",
    ],
    sections: [
      {
        heading: "Le due strade di importazione",
        body: [
          "La prima è l'importazione da file: si genera un file XML con gli ordini e lo si carica in Easyfatt dalla sezione degli ordini, tra le utilità di importazione.",
          "La seconda riguarda le edizioni che includono la sincronizzazione con l'e-commerce: Easyfatt può scaricare i nuovi ordini da un indirizzo web configurato, premendo il pulsante di download degli ordini dal web. È lo stesso meccanismo usato dai connettori per negozi online.",
        ],
      },
      {
        heading: "Il limite da conoscere",
        body: [
          "Easyfatt è un software installato sul computer e non prevede automatismi programmati per questi scambi: l'importazione parte quando l'operatore la avvia. Non è un problema se a monte arriva un file già pulito, con cliente, codici articolo e quantità corretti.",
        ],
      },
      {
        heading: "Come collegarlo agli ordini via email",
        body: ["Il flusso tipico con Inordine è questo:"],
        list: [
          "Gli ordini arrivano in casella come oggi.",
          "Inordine li legge, abbina i codici al tuo catalogo Easyfatt e li mette in coda di conferma.",
          "L'operatore conferma gli ordini.",
          "In Easyfatt un clic importa gli ordini confermati, già nel formato giusto.",
        ],
      },
    ],
    faq: [
      {
        q: "Tutte le edizioni di Easyfatt scaricano gli ordini dal web?",
        a: "No: la sincronizzazione con l'e-commerce è indicata per alcune edizioni. Controlla la tua edizione; in alternativa si usa sempre l'importazione da file.",
      },
      {
        q: "Serve un e-commerce per usare questa funzione?",
        a: "No. Il meccanismo di download è pensato per i negozi online, ma qualsiasi sistema che espone gli ordini nel formato atteso può usarlo.",
      },
    ],
    sources: [
      { title: "TeamSystem: integrazione Danea Easyfatt", url: "https://www.teamsystem.com/commerce/integrazione-gestionale/integrazione-danea-easyfatt/" },
      { title: "Prestalia: importazione degli ordini in Danea", url: "https://help.prestalia.it/?p=3529" },
      { title: "Prestalia: limiti di automazione di Easyfatt", url: "https://help.prestalia.it/documentation/importa-da-danea-a-prestashop/importazione/" },
      { title: "Shopify App Store: Danea Easyfatt Import/Export", url: "https://apps.shopify.com/danea-easyfatt-import-export" },
    ],
  },
  {
    slug: "schede-sicurezza-certificazioni-clienti-distributore",
    seoTitle: "Schede di sicurezza e certificati ai clienti",
    title: "Schede di sicurezza e certificazioni ai clienti: cosa deve mandare un distributore",
    description:
      "Quali documenti dei prodotti un grossista deve dare ai clienti, quando vanno aggiornati e come prepararli per cliente senza cercarli a mano.",
    updated: "2026-12-08",
    readingMinutes: 6,
    answer:
      "Un distributore deve dare ai clienti la scheda di sicurezza delle sostanze e miscele pericolose al più tardi alla prima fornitura, gratuitamente, e mandare la versione aggiornata a chi ha ricevuto il prodotto nei 12 mesi precedenti (REACH, art. 31). Per i materiali a contatto con alimenti la dichiarazione di conformità accompagna il prodotto lungo la filiera. Per farlo senza errori servono due elenchi: cosa hai venduto a chi e da quale fornitore arrivava.",
    takeaways: [
      "Scheda di sicurezza: gratis, al più tardi alla prima consegna, e la revisione va a chi ha comprato negli ultimi 12 mesi.",
      "Il fornitore giusto è quello da cui arrivava la merce venduta: di solito l'ultimo acquisto prima della vendita.",
      "Lo storico ordini del cliente e l'export acquisti del gestionale bastano per sapere quali documenti mandare.",
      "Un link per cliente con i soli documenti suoi evita allegati pesanti e versioni sbagliate.",
    ],
    sections: [
      {
        heading: "Quali documenti chiedono i clienti",
        body: ["Dipende dal settore, ma le richieste ricorrenti sono quasi sempre le stesse:"],
        list: [
          "Scheda tecnica: caratteristiche e prestazioni del prodotto.",
          "Scheda di sicurezza (SDS) per sostanze e miscele pericolose: è un obbligo del regolamento REACH, non una cortesia.",
          "Dichiarazione di conformità: CE/UE per i prodotti marcati, dichiarazione di prestazione (DoP) per i prodotti da costruzione, dichiarazione MOCA per i materiali a contatto con alimenti.",
          "Certificati: ISO del produttore, FSC o PEFC, rapporti di prova e analisi.",
        ],
      },
      {
        heading: "Le regole sulle schede di sicurezza",
        body: [
          "Il regolamento REACH (CE 1907/2006, art. 31) chiede di fornire la scheda di sicurezza gratuitamente, su carta o in formato elettronico, al più tardi alla data della prima fornitura della sostanza o miscela.",
          "Quando la scheda viene aggiornata, per esempio per nuove informazioni sui pericoli, la versione nuova va messa a disposizione di tutti i destinatari a cui il prodotto è stato fornito nei 12 mesi precedenti. Per un distributore è la parte più difficile: bisogna sapere chi ha comprato quel prodotto nell'ultimo anno.",
        ],
      },
      {
        heading: "Materiali a contatto con alimenti",
        body: [
          "Per i materiali e oggetti destinati al contatto con alimenti soggetti a misure specifiche, il regolamento CE 1935/2004 (art. 16) prevede una dichiarazione scritta di conformità; per la plastica il regolamento UE 10/2011 (art. 15 e allegato IV) ne definisce il contenuto. Chi distribuisce imballaggi o utensili per l'alimentare se la sente chiedere a ogni nuovo cliente.",
        ],
      },
      {
        heading: "Come organizzarsi senza cercare i PDF a mano",
        body: ["Il lavoro diventa veloce quando i documenti sono legati ai codici articolo e ai fornitori, non sparsi nelle email:"],
        list: [
          "Esporta dal gestionale le righe di acquisto (codice, fornitore, data): è la tabella da chi hai comprato cosa.",
          "Salva i documenti con il codice articolo nel nome del file e la data di scadenza o revisione.",
          "Per ogni cliente parti dagli ordini confermati: ogni prodotto venduto prende il fornitore dell'ultimo acquisto prima della vendita.",
          "Manda un link con i soli documenti di quel cliente e tieni traccia di cosa hai mandato e quando: alla revisione successiva sai subito a chi rimandarla.",
        ],
      },
    ],
    faq: [
      {
        q: "Devo mandare la scheda di sicurezza anche se il cliente non la chiede?",
        a: "Per le sostanze e miscele pericolose sì: va fornita al più tardi alla prima consegna, senza costi. Per alcune miscele non classificate come pericolose ma che contengono sostanze pericolose sopra certe soglie va data se il cliente la chiede (art. 31, par. 3); per le altre sostanze valgono le informazioni previste dall'art. 32.",
      },
      {
        q: "Posso mandare un link invece degli allegati?",
        a: "Il regolamento ammette il formato elettronico. Un link con i documenti del cliente evita allegati pesanti; tieni comunque traccia della data di invio e conserva le versioni mandate.",
      },
      {
        q: "Devo dire al cliente chi è il produttore?",
        a: "Non sempre: molti distributori preferiscono non indicarlo nella mail. Le schede di sicurezza e le dichiarazioni riportano comunque i dati di chi le emette.",
      },
    ],
    sources: [
      { title: "Regolamento (CE) 1907/2006 (REACH), testo consolidato su EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg/2006/1907/oj" },
      { title: "Regolamento (CE) 1935/2004 sui materiali a contatto con alimenti", url: "https://eur-lex.europa.eu/eli/reg/2004/1935/oj" },
      { title: "Regolamento (UE) 10/2011 sui materiali di plastica a contatto con alimenti", url: "https://eur-lex.europa.eu/eli/reg/2011/10/oj" },
    ],
  },
];
