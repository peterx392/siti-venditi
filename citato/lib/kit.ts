import type { Kind, Profile } from "./monitor";

/*
 * Kit visibilità: il lavoro di un consulente SEO locale e social, trasformato in compiti chiari.
 * Ogni voce dice perché conta e come si fa; le affermazioni sui fattori di ranking citano la fonte.
 * Lo stato (voci fatte, dati dell'attività, testi generati) vive in accounts.settings.kit: nessuna tabella nuova.
 */

export type Area = "dati" | "google" | "recensioni" | "social" | "sito" | "fonti";

export const AREAS: { id: Area; label: string; intro: string }[] = [
  { id: "dati", label: "Dati dell'attività", intro: "Scrivili una volta, copiali uguali ovunque: nome, indirizzo e telefono identici aiutano Google e le AI a fidarsi." },
  { id: "google", label: "Scheda Google", intro: "Il profilo dell'attività su Google è la fonte che pesa di più nelle ricerche locali e nelle risposte delle AI che usano Maps." },
  { id: "recensioni", label: "Recensioni", intro: "Numero, voto e risposte contano per Google e per chi sceglie. Messaggi pronti per chiederle nel modo giusto e risposte già scritte." },
  { id: "social", label: "Social", intro: "Instagram, TikTok, Facebook e LinkedIn hanno una loro ricerca: si vince con nome, bio e didascalie scritte con le parole dei clienti." },
  { id: "sito", label: "Sito", intro: "Controllo tecnico in tempo reale, con cosa sistemare e come, più le pagine che rispondono alle domande dei clienti." },
  { id: "fonti", label: "Fonti e directory", intro: "Le AI compongono le risposte da più fonti. Essere presenti, con dati coerenti, dove guardano è il modo più diretto per essere citati." },
];

export type KitItem = {
  id: string;
  area: Area;
  /** Sottogruppo mostrato come intestazione (es. la piattaforma social). */
  group?: string;
  title: string;
  why: string;
  how: string;
  /** Se presente, la voce vale solo per questi tipi di attività. */
  kinds?: Kind[];
  link?: { href: string; label: string };
  source?: { title: string; url: string };
  /** Voci con più effetto: vanno in cima ai "prossimi passi". */
  key?: boolean;
};

const SRC = {
  ranking: { title: "Google · Come migliorare il posizionamento locale", url: "https://support.google.com/business/answer/7091?hl=it" },
  lsrf: { title: "Whitespark · Local Search Ranking Factors 2026", url: "https://whitespark.ca/local-search-ranking-factors/" },
  policy: { title: "Google Maps · Contenuti vietati e con limitazioni", url: "https://support.google.com/contributionpolicy/answer/7400114?hl=it" },
  selfServing: { title: "Google Search Central · Recensioni autoreferenziali (2019)", url: "https://developers.google.com/search/blog/2019/09/making-review-rich-results-more-helpful" },
  instagram: { title: "Instagram · Come funziona la ricerca", url: "https://about.instagram.com/blog/announcements/break-down-how-instagram-search-works/" },
  openai: { title: "OpenAI · Crawler e user agent", url: "https://platform.openai.com/docs/bots" },
  legge: { title: "PMI.it · Recensioni false, le nuove regole dal 7 aprile 2026", url: "https://www.pmi.it/impresa/normativa/491551/divieto-false-recensioni-effetti-pratici-turismo-ristorazione.html" },
};

export const ITEMS: KitItem[] = [
  /* ---------- Dati dell'attività ---------- */
  {
    id: "d-nap",
    area: "dati",
    key: true,
    title: "Nome, indirizzo e telefono identici ovunque",
    why: "Google e gli assistenti AI incrociano le fonti: se sito, scheda Google, Facebook e directory dicono cose diverse, si fidano meno e citano qualcun altro.",
    how: "Compila i dati qui sotto e copia il blocco pronto in sito, scheda Google, social e directory. Stessa grafia del nome, stesso numero, stesso indirizzo.",
  },
  {
    id: "d-schema",
    area: "dati",
    key: true,
    title: "Dati strutturati dell'attività sul sito",
    why: "Il codice JSON-LD dice a Google e ai bot delle AI, in modo non ambiguo, chi sei, dove sei, quando sei aperto e quali sono i tuoi profili ufficiali (sameAs).",
    how: "Copia il codice generato qui sotto nella home del sito (in WordPress con un plugin per l'header o nel tema). Poi controllalo con il Test dei risultati multimediali di Google.",
    link: { href: "https://search.google.com/test/rich-results", label: "Test dei risultati multimediali" },
  },
  {
    id: "d-piva",
    area: "dati",
    title: "Partita IVA nel piè di pagina del sito",
    why: "Per le imprese italiane indicarla nel sito è un obbligo (art. 35 DPR 633/1972) ed è un segnale di affidabilità per clienti e motori.",
    how: "Aggiungi nel footer di ogni pagina ragione sociale, sede e P.IVA.",
  },

  /* ---------- Scheda Google ---------- */
  {
    id: "g-verifica",
    area: "google",
    key: true,
    title: "Rivendica e verifica la scheda",
    why: "Senza verifica non controlli cosa mostra Google: orari, foto e modifiche suggerite da altri possono restare sbagliati.",
    how: "Vai su Google Business Profile, cerca la tua attività, rivendicala e completa la verifica (video, telefono o altro metodo proposto).",
    link: { href: "https://business.google.com/", label: "Apri Google Business Profile" },
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-categoria",
    area: "google",
    key: true,
    title: "Categoria principale la più precisa possibile",
    why: "Nel sondaggio Whitespark 2026 tra esperti di SEO locale è il primo fattore per comparire nel riquadro delle mappe, appena davanti alla distanza.",
    how: "Scegli la categoria più specifica per quello che vuoi vendere (es. «Pizzeria», non «Ristorante»). Aggiungi categorie secondarie solo per servizi che offri davvero. Guarda le categorie dei primi tre concorrenti su Maps.",
    source: SRC.lsrf,
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-nome",
    area: "google",
    title: "Nome reale, senza parole aggiunte",
    why: "Aggiungere città o parole chiave al nome viola le linee guida di Google e può portare alla sospensione della scheda.",
    how: "Usa esattamente il nome che compare su insegna, sito e documenti. Le parole chiave vanno in categoria, servizi e descrizione.",
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-completa",
    area: "google",
    key: true,
    title: "Scheda completa: indirizzo o zona servita, telefono, sito, orari",
    why: "Google indica la pertinenza come primo dei tre fattori del posizionamento locale (pertinenza, distanza, notorietà): informazioni complete e dettagliate lo aiutano ad abbinarti alle ricerche giuste.",
    how: "Compila ogni campo. Se lavori a domicilio e non ricevi clienti in sede, indica la zona servita invece dell'indirizzo.",
    source: SRC.ranking,
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-orari",
    area: "google",
    title: "Orari speciali per festività e chiusure",
    why: "Trovare chiuso quando Google dice aperto è il modo più rapido per ricevere una recensione negativa.",
    how: "Prima di ogni festività e ponte imposta gli orari speciali. Aggiorna subito le chiusure per ferie.",
    kinds: ["locale"],
  },
  {
    id: "g-descrizione",
    area: "google",
    title: "Descrizione di 750 caratteri con cosa fai, per chi e dove",
    why: "È uno dei testi che Google e le AI leggono per capire di cosa ti occupi.",
    how: "Scrivi cosa fai, per chi, in che zona e cosa ti distingue. Niente link e niente offerte: per quelle ci sono gli aggiornamenti. Puoi farla scrivere qui sotto e correggerla.",
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-servizi",
    area: "google",
    title: "Servizi o prodotti con una riga di descrizione",
    why: "Ogni servizio descritto è una ricerca in più a cui la scheda può rispondere.",
    how: "Inserisci tutti i servizi principali, con descrizione e prezzo indicativo dove ha senso.",
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-foto",
    area: "google",
    key: true,
    title: "Foto vere e recenti: esterno, interno, prodotti, persone",
    why: "Le foto mostrano a chi cerca cosa trova davvero e rendono la scheda più cliccata. Le foto di repertorio non aiutano.",
    how: "Carica logo, copertina e almeno 10 foto reali. Aggiungine qualcuna ogni mese: piatti nuovi, lavori finiti, il team.",
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-attributi",
    area: "google",
    title: "Attributi compilati",
    why: "Accessibilità, pagamenti, prenotazione, servizi: rispondono a ricerche precise come «accessibile in sedia a rotelle» o «con dehors».",
    how: "Nella scheda apri «Modifica profilo» e compila tutti gli attributi che ti riguardano.",
    kinds: ["locale"],
  },
  {
    id: "g-post",
    area: "google",
    title: "Un aggiornamento al mese",
    why: "Novità, eventi e offerte tengono la scheda viva e danno a chi la guarda un motivo per scegliere te.",
    how: "Pubblica almeno un aggiornamento al mese, con una foto vera e un invito all'azione (chiama, prenota, indicazioni).",
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-utm",
    area: "google",
    title: "Link al sito con un parametro per misurare le visite",
    why: "Senza un parametro le visite dalla scheda finiscono tra quelle «dirette» e non sai quanto rende.",
    how: "Come sito della scheda usa il tuo indirizzo con ?utm_source=google&utm_medium=organic&utm_campaign=scheda: nelle statistiche del sito vedrai le visite arrivate da Google Maps.",
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-domande",
    area: "google",
    title: "Le risposte alle domande frequenti stanno su sito, descrizione e recensioni",
    why: "Google sta sostituendo le «Domande e risposte» della scheda con risposte generate dall'AI a partire dalle informazioni che trova: scheda, recensioni e sito.",
    how: "Nella sezione Sito trovi le bozze delle risposte alle domande dei tuoi clienti: mettile in una pagina del sito e riprendi le più importanti nella descrizione.",
    kinds: ["locale"],
  },
  {
    id: "g-statistiche",
    area: "google",
    title: "Guarda le statistiche della scheda ogni mese",
    why: "Chiamate, richieste di indicazioni e ricerche ti dicono se le azioni funzionano, insieme al controllo mensile di Citato.",
    how: "Nella scheda apri «Rendimento» e annota chiamate e indicazioni del mese.",
    kinds: ["locale", "b2b"],
  },
  {
    id: "g-merchant",
    area: "google",
    title: "Prodotti su Google con Merchant Center",
    why: "Le schede prodotto gratuite fanno comparire i tuoi articoli nella scheda Shopping e nelle ricerche di prodotto.",
    how: "Crea un account Merchant Center, collega il sito e carica il feed dei prodotti (molte piattaforme e-commerce lo generano da sole).",
    link: { href: "https://merchants.google.com/", label: "Apri Merchant Center" },
    kinds: ["brand"],
  },

  /* ---------- Recensioni ---------- */
  {
    id: "r-link",
    area: "recensioni",
    key: true,
    title: "Tieni pronto il link diretto per la recensione",
    why: "Google indica numero e voto delle recensioni tra i fattori del posizionamento locale. Un link diretto toglie ai clienti ogni passaggio.",
    how: "Nella scheda Google premi «Chiedi recensioni» e copia il link. Incollalo qui sotto: i messaggi si compilano da soli.",
    source: SRC.ranking,
    kinds: ["locale", "b2b"],
  },
  {
    id: "r-tutti",
    area: "recensioni",
    key: true,
    title: "Chiedile a tutti, senza premi in cambio",
    why: "Le regole di Google vietano di offrire sconti o regali per una recensione e di chiederla solo ai clienti contenti. Le recensioni contrarie alle regole possono essere rimosse.",
    how: "Usa lo stesso messaggio con tutti i clienti, subito dopo il servizio. Mai filtri del tipo «se ti siamo piaciuti lascia una recensione, altrimenti scrivici».",
    source: SRC.policy,
  },
  {
    id: "r-30",
    area: "recensioni",
    title: "Ristoranti, bar e strutture turistiche: chiedila entro pochi giorni",
    why: "Dal 7 aprile 2026 la legge annuale sulle PMI considera lecite, per ristorazione e turismo, solo le recensioni di chi ha usufruito davvero del servizio, scritte entro 30 giorni e senza incentivi. Puoi segnalare alle piattaforme quelle che non rispettano queste regole.",
    how: "Manda il messaggio lo stesso giorno o il giorno dopo la visita. Tieni traccia delle recensioni sospette e segnalale alla piattaforma.",
    source: SRC.legge,
    kinds: ["locale"],
  },
  {
    id: "r-rispondi",
    area: "recensioni",
    key: true,
    title: "Rispondi a tutte le recensioni, entro una settimana",
    why: "Le risposte mostrano a chi legge che ci sei e dicono a Google e alle AI per cosa sei apprezzato, con parole tue.",
    how: "Ringrazia per nome, cita un dettaglio della visita e il servizio (es. «la pizza con farina di grani antichi»), firma. Le bozze qui sotto partono già così.",
  },
  {
    id: "r-negative",
    area: "recensioni",
    title: "Alle negative rispondi con calma e porta la conversazione fuori",
    why: "Chi legge giudica più la tua risposta che la critica. Una risposta aggressiva fa più danni della recensione.",
    how: "Ringrazia, riconosci il problema senza discutere i dettagli, offri un contatto diretto. Niente dati personali del cliente. Se la recensione viola le regole, segnalala alla piattaforma invece di rispondere a tono.",
  },
  {
    id: "r-altre",
    area: "recensioni",
    title: "Recensioni anche dove cercano i tuoi clienti",
    why: "Le AI non leggono solo Google: per ristoranti e hotel pesano TripAdvisor, TheFork e Booking, per i negozi online Trustpilot, per tutti Facebook.",
    how: "Scegli una seconda piattaforma tra quelle in Fonti e directory e alterna il link nei messaggi.",
  },
  {
    id: "r-mai",
    area: "recensioni",
    title: "Mai comprare, scambiare o scrivere recensioni",
    why: "È vietato dalle regole delle piattaforme e, per ristorazione e turismo, dalla legge annuale PMI 2026. Le piattaforme le rimuovono e possono segnalare la scheda.",
    how: "Se un'agenzia ti propone «pacchetti di recensioni», rifiuta.",
    source: SRC.policy,
  },
  {
    id: "r-sito",
    area: "recensioni",
    title: "Mostra sul sito qualche recensione vera, con il link alla fonte",
    why: "Rassicura chi arriva sul sito. Attenzione: Google non mostra le stelline per le recensioni della tua attività pubblicate sul tuo sito (recensioni «autoreferenziali»), quindi non serve il markup Review per questo.",
    how: "Riporta 3-5 recensioni con nome, data e link alla scheda Google o alla piattaforma.",
    source: SRC.selfServing,
  },

  /* ---------- Sito ---------- */
  {
    id: "w-faq",
    area: "sito",
    key: true,
    title: "Una pagina di domande frequenti con la risposta nella prima frase",
    why: "Gli assistenti AI citano volentieri testi che rispondono subito e in modo chiaro. Le domande giuste sono quelle che monitori in Citato.",
    how: "Usa le bozze qui sotto: una domanda per titolo, la risposta nella prima frase con nome e città, poi i dettagli. Aggiornala quando cambiano prezzi o servizi.",
  },
  {
    id: "w-servizi",
    area: "sito",
    title: "Una pagina per ogni servizio principale",
    why: "Una pagina dedicata risponde meglio a una ricerca precisa di un elenco generico, sia su Google sia nelle risposte delle AI.",
    how: "Per ogni servizio: cosa comprende, per chi è, tempi e prezzi indicativi, foto vere, domande frequenti. Se lavori in più città, una pagina per zona solo con contenuti davvero diversi, non copie con il nome della città cambiato.",
  },
  {
    id: "w-chi",
    area: "sito",
    title: "Pagina «Chi siamo» con persone, storia e prove",
    why: "Chi decide (e gli algoritmi) cerca segnali di esperienza e affidabilità: chi c'è dietro, da quanto, con quali risultati.",
    how: "Foto e nomi delle persone, anno di apertura, certificazioni, associazioni, premi, clienti che hanno accettato di essere citati.",
  },
  {
    id: "w-console",
    area: "sito",
    key: true,
    title: "Google Search Console e Bing Webmaster Tools collegati",
    why: "Ti dicono per quali ricerche compari, quali pagine sono escluse e perché. Bing alimenta anche Copilot e altri assistenti.",
    how: "Verifica il sito in Search Console, invia la sitemap, poi importa tutto in Bing Webmaster Tools con un clic.",
    link: { href: "https://search.google.com/search-console", label: "Apri Search Console" },
  },
  {
    id: "w-mobile",
    area: "sito",
    title: "Sito veloce da telefono",
    why: "La maggior parte delle ricerche locali parte dal telefono: una pagina lenta perde clienti prima ancora di essere letta.",
    how: "Prova la home con PageSpeed Insights e chiedi a chi gestisce il sito di sistemare i primi tre suggerimenti (di solito immagini troppo pesanti e cache).",
    link: { href: "https://pagespeed.web.dev/", label: "Apri PageSpeed Insights" },
  },

  /* ---------- Social ---------- */
  {
    id: "s-ig-nome",
    area: "social",
    group: "Instagram",
    key: true,
    title: "Nome del profilo con cosa fai e dove",
    why: "La ricerca di Instagram confronta le parole cercate con nome utente e nome del profilo: è il primo segnale.",
    how: "Nel campo Nome scrivi nome + attività + città (es. «Da Gino · Pizzeria Bergamo»). Il nome utente resta il tuo marchio.",
    source: SRC.instagram,
    kinds: ["locale", "brand"],
  },
  {
    id: "s-ig-bio",
    area: "social",
    group: "Instagram",
    title: "Bio con parole chiave, città e un invito all'azione",
    why: "Instagram consiglia di mettere nella bio parole chiave su chi sei e, per un'attività locale, la tua zona: così ti trova chi cerca vicino a te.",
    how: "150 caratteri: cosa fai, per chi, dove, e cosa fare (prenota, ordina, scrivici). La bozza è qui sotto.",
    source: SRC.instagram,
    kinds: ["locale", "brand"],
  },
  {
    id: "s-ig-didascalie",
    area: "social",
    group: "Instagram",
    title: "Parole chiave e hashtag nella didascalia, non nei commenti",
    why: "Instagram usa didascalie, hashtag e luoghi per far trovare i post; quelli nei commenti non contano per la ricerca.",
    how: "Descrivi il contenuto con le parole che userebbe un cliente («torta di compleanno senza glutine a Bergamo»), aggiungi 3-5 hashtag pertinenti e tagga il luogo.",
    source: SRC.instagram,
    kinds: ["locale", "brand"],
  },
  {
    id: "s-ig-pro",
    area: "social",
    group: "Instagram",
    title: "Account professionale con categoria, contatti e indirizzo",
    why: "Categoria e pulsanti di contatto rendono chiaro cosa sei e trasformano le visite in chiamate.",
    how: "Passa a un account professionale, scegli la categoria, aggiungi indirizzo, telefono, email e il link al sito o alle prenotazioni.",
    kinds: ["locale", "brand"],
  },
  {
    id: "s-ig-costanza",
    area: "social",
    group: "Instagram",
    title: "Pubblica con costanza e senza scorciatoie",
    why: "La ricerca tiene conto dell'attività sui contenuti (clic, mi piace, condivisioni, follow). Gli account che fanno spam scendono nei risultati.",
    how: "Meglio due contenuti a settimana per sempre che dieci in un mese. Niente follower comprati né gruppi di scambio like.",
    source: SRC.instagram,
    kinds: ["locale", "brand"],
  },
  {
    id: "s-tt-parole",
    area: "social",
    group: "TikTok",
    title: "Di' la parola chiave nei primi secondi e scrivila a schermo",
    why: "Su TikTok molte persone cercano come su un motore di ricerca: parlato, testo a schermo e didascalia aiutano il video a comparire per quella ricerca.",
    how: "Apri il video con la domanda del cliente («Dove mangiare la pizza napoletana a Bergamo?»), ripetila nel testo a schermo e nella didascalia. Le idee video qui sotto partono dalle domande che monitori.",
    kinds: ["locale", "brand"],
  },
  {
    id: "s-tt-profilo",
    area: "social",
    group: "TikTok",
    title: "Nome e bio del profilo con attività e città",
    why: "Come su Instagram, il profilo è la prima cosa che la ricerca abbina.",
    how: "Nome con attività e città, bio di 80 caratteri con cosa fai e un invito all'azione.",
    kinds: ["locale", "brand"],
  },
  {
    id: "s-fb-pagina",
    area: "social",
    group: "Facebook",
    title: "Pagina completa: categoria, indirizzo, orari, telefono, WhatsApp",
    why: "Facebook è una delle fonti che gli assistenti AI e le directory leggono per orari e contatti.",
    how: "Compila tutti i campi con gli stessi dati della scheda Google e attiva le recensioni (consigli).",
    kinds: ["locale", "brand"],
  },
  {
    id: "s-li-pagina",
    area: "social",
    group: "LinkedIn",
    key: true,
    title: "Pagina aziendale con descrizione, specialità e sede",
    why: "Per chi vende ad altre aziende LinkedIn è spesso la fonte che le AI usano per capire chi sei, cosa fai e quanto sei grande.",
    how: "Descrizione con le parole che usano i tuoi clienti, specialità (sono parole chiave), sito, sede, settore e dimensione.",
    link: { href: "https://www.linkedin.com/company/setup/new/", label: "Crea la pagina" },
    kinds: ["b2b", "brand"],
  },
  {
    id: "s-li-persone",
    area: "social",
    group: "LinkedIn",
    title: "Titolari e commerciali collegati alla pagina, con post regolari",
    why: "Nel B2B ci si fida delle persone: i post dei titolari raggiungono più persone della pagina aziendale.",
    how: "Chiedi ai collaboratori di indicare l'azienda nel profilo. Un post a settimana di un titolare: un problema risolto per un cliente, una domanda frequente.",
    kinds: ["b2b"],
  },
  {
    id: "s-yt",
    area: "social",
    group: "YouTube",
    title: "Video che rispondono alle domande dei clienti",
    why: "YouTube è un motore di ricerca a sé ed è tra le fonti che Google mostra nelle risposte.",
    how: "Titolo = la domanda, prima riga della descrizione = la risposta, capitoli per i passaggi. Anche video semplici girati col telefono.",
    kinds: ["brand", "b2b"],
  },
  {
    id: "s-link",
    area: "social",
    group: "Tutti",
    title: "Sito e social collegati nei due sensi",
    why: "I link reciproci (e il campo sameAs nei dati strutturati) dicono a Google e alle AI che quei profili sono davvero tuoi.",
    how: "Metti i link ai profili nel footer del sito e il link al sito nella bio di ogni profilo.",
  },
];

/** Directory e piattaforme dove essere presenti, per tipo di attività. */
export const DIRECTORIES: { id: string; name: string; url: string; why: string; kinds: Kind[]; sectors?: RegExp }[] = [
  { id: "f-google", name: "Google Business Profile", url: "https://business.google.com/", why: "Ricerca locale, Maps e risposte di Gemini.", kinds: ["locale", "b2b"] },
  { id: "f-bing", name: "Bing Places", url: "https://www.bingplaces.com/", why: "Alimenta Bing, Copilot e altri assistenti che usano Bing. Si importa dalla scheda Google in pochi minuti.", kinds: ["locale", "b2b"] },
  { id: "f-apple", name: "Apple Business Connect", url: "https://businessconnect.apple.com/", why: "La scheda su Apple Maps e Siri, usati da chi ha un iPhone.", kinds: ["locale"] },
  { id: "f-facebook", name: "Pagina Facebook", url: "https://www.facebook.com/pages/create", why: "Orari, contatti e recensioni letti da persone e assistenti.", kinds: ["locale", "brand", "b2b"] },
  { id: "f-tripadvisor", name: "Tripadvisor", url: "https://www.tripadvisor.it/Owners", why: "Tra le fonti più citate per ristoranti, hotel e attrazioni.", kinds: ["locale"], sectors: /ristor|pizz|trattor|osteria|bar|cafe|caff|hotel|b&b|albergo|agritur|tour|museo|pub|enotec|gelat|pasticc|bistrot/i },
  { id: "f-thefork", name: "TheFork", url: "https://www.theforkmanager.com/", why: "Prenotazioni e recensioni per la ristorazione.", kinds: ["locale"], sectors: /ristor|pizz|trattor|osteria|bistrot|sushi/i },
  { id: "f-booking", name: "Booking.com", url: "https://join.booking.com/", why: "Fonte principale per strutture ricettive.", kinds: ["locale"], sectors: /hotel|b&b|albergo|agritur|affittacamer|ostello|resort|casa vacanz/i },
  { id: "f-yelp", name: "Yelp", url: "https://biz.yelp.it/", why: "Usato come fonte da diversi assistenti AI, anche in Italia.", kinds: ["locale"] },
  { id: "f-paginegialle", name: "PagineGialle", url: "https://www.paginegialle.it/", why: "Directory italiana storica, spesso tra i primi risultati per nome dell'attività.", kinds: ["locale", "b2b"] },
  { id: "f-trustpilot", name: "Trustpilot", url: "https://business.trustpilot.com/", why: "Recensioni per negozi online: molto citato quando si chiede se un sito è affidabile.", kinds: ["brand"] },
  { id: "f-merchant", name: "Google Merchant Center", url: "https://merchants.google.com/", why: "Prodotti gratuiti nella scheda Shopping di Google.", kinds: ["brand"] },
  { id: "f-linkedin", name: "Pagina LinkedIn", url: "https://www.linkedin.com/company/setup/new/", why: "Fonte su chi sei e cosa fai per chi vende ad aziende.", kinds: ["b2b", "brand"] },
  { id: "f-europages", name: "Europages", url: "https://www.europages.it/", why: "Directory B2B europea di fornitori e produttori.", kinds: ["b2b"] },
  { id: "f-kompass", name: "Kompass", url: "https://www.kompass.com/", why: "Directory B2B usata da buyer e uffici acquisti.", kinds: ["b2b"] },
  { id: "f-wikidata", name: "Wikidata", url: "https://www.wikidata.org/", why: "Base di dati aperta che molti sistemi AI usano per riconoscere le organizzazioni. Solo se sei citato da fonti indipendenti.", kinds: ["brand", "b2b"] },
  { id: "f-bingwm", name: "Bing Webmaster Tools", url: "https://www.bing.com/webmasters", why: "Fa indicizzare il sito su Bing, usato da Copilot e da altri assistenti. Si importa da Search Console.", kinds: ["locale", "brand", "b2b"] },
  { id: "f-gsc", name: "Google Search Console", url: "https://search.google.com/search-console", why: "Ti dice per quali ricerche compari e se ci sono pagine escluse da Google.", kinds: ["locale", "brand", "b2b"] },
];

export function itemsFor(kind: Kind, area?: Area): KitItem[] {
  return ITEMS.filter((i) => (!area || i.area === area) && (!i.kinds || i.kinds.includes(kind)));
}

export function directoriesFor(kind: Kind, sector: string | null) {
  return DIRECTORIES.filter((d) => d.kinds.includes(kind) && (!d.sectors || d.sectors.test(sector ?? "")));
}

/* ---------- Stato salvato ---------- */

export type Nap = {
  name: string;
  schemaType: string;
  street: string;
  cap: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  hours: string;
  vat: string;
  priceRange: string;
  reviewLink: string;
  mapsLink: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  linkedin: string;
  youtube: string;
};

export const NAP_KEYS: (keyof Nap)[] = [
  "name", "schemaType", "street", "cap", "city", "province", "phone", "email", "hours", "vat", "priceRange",
  "reviewLink", "mapsLink", "instagram", "facebook", "tiktok", "linkedin", "youtube",
];

export type SiteCheck = { at: string; url: string; score: number; checks: { id: string; label: string; ok: boolean; detail: string; fix?: string; group?: string }[] };

export type Texts = {
  profili?: { at: string; data: Record<string, string> };
  faq?: { at: string; data: { domanda: string; risposta: string }[] };
  video?: { at: string; data: { titolo: string; gancio: string; cosa_mostrare: string; didascalia: string }[] };
};

export type KitState = { done: string[]; nap: Partial<Nap>; site?: SiteCheck; texts?: Texts };

export function kitOf(settings: Record<string, unknown> | null | undefined): KitState {
  const k = (settings?.kit ?? {}) as Partial<KitState>;
  return { done: Array.isArray(k.done) ? k.done : [], nap: k.nap ?? {}, site: k.site, texts: k.texts ?? {} };
}

/** Dati completati dal profilo dove l'utente non ha ancora scritto nulla. */
export function napWithDefaults(nap: Partial<Nap>, p: Profile | null): Nap {
  const base: Nap = {
    name: p?.business ?? "", schemaType: guessType(p), street: "", cap: "", city: p?.city ?? "", province: "", phone: "", email: "",
    hours: "", vat: "", priceRange: "", reviewLink: "", mapsLink: "", instagram: "", facebook: "", tiktok: "", linkedin: "", youtube: "",
  };
  for (const k of NAP_KEYS) if (typeof nap[k] === "string" && nap[k]) base[k] = nap[k] as string;
  return base;
}

/* ---------- Avanzamento ---------- */

export function progress(kind: Kind, sector: string | null, done: string[]) {
  const set = new Set(done);
  const ids = [...ITEMS.filter((i) => !i.kinds || i.kinds.includes(kind)).map((i) => i.id), ...directoriesFor(kind, sector).map((d) => d.id)];
  const byArea = Object.fromEntries(
    AREAS.map((a) => {
      const list = a.id === "fonti" ? directoriesFor(kind, sector).map((d) => d.id) : itemsFor(kind, a.id).map((i) => i.id);
      return [a.id, { done: list.filter((id) => set.has(id)).length, total: list.length }];
    }),
  ) as Record<Area, { done: number; total: number }>;
  const next = ITEMS.filter((i) => (!i.kinds || i.kinds.includes(kind)) && !set.has(i.id)).sort((a, b) => Number(!!b.key) - Number(!!a.key)).slice(0, 3);
  return { done: ids.filter((id) => set.has(id)).length, total: ids.length, byArea, next };
}

/* ---------- Tipi schema.org ---------- */

export const SCHEMA_TYPES: { id: string; label: string; match?: RegExp }[] = [
  { id: "LocalBusiness", label: "Attività locale (generico)" },
  { id: "Restaurant", label: "Ristorante, trattoria, osteria", match: /ristor|trattor|osteria|bistrot|sushi|cucina/i },
  { id: "Restaurant", label: "Pizzeria", match: /pizz/i },
  { id: "CafeOrCoffeeShop", label: "Bar, caffetteria", match: /\bbar\b|caff|cafe/i },
  { id: "Bakery", label: "Panificio, pasticceria", match: /panif|pasticc|forno/i },
  { id: "IceCreamShop", label: "Gelateria", match: /gelat/i },
  { id: "Hotel", label: "Hotel, albergo", match: /hotel|albergo/i },
  { id: "BedAndBreakfast", label: "B&B", match: /b&b|bed and breakfast/i },
  { id: "Store", label: "Negozio", match: /negozio|boutique|abbigliam|ferrament|libreria|ottica|fiorai/i },
  { id: "BeautySalon", label: "Estetista, centro estetico", match: /estet|beauty/i },
  { id: "HairSalon", label: "Parrucchiere, barbiere", match: /parrucch|barbier/i },
  { id: "Dentist", label: "Dentista", match: /dentist|odontoiatr/i },
  { id: "MedicalClinic", label: "Studio medico, poliambulatorio", match: /medic|clinic|poliambul|fisioter/i },
  { id: "AutoRepair", label: "Officina, carrozzeria", match: /officin|carrozz|gommist|meccanic/i },
  { id: "HomeAndConstructionBusiness", label: "Edilizia, impianti, artigiani della casa", match: /edil|idraul|elettric|impiant|serrament|imbiang|termoidr/i },
  { id: "ProfessionalService", label: "Studio professionale", match: /studio|consulen|commerciali|architett|ingegner|geometr/i },
  { id: "LegalService", label: "Studio legale", match: /avvocat|legale|notai/i },
  { id: "AccountingService", label: "Commercialista, contabilità", match: /commercialist|contabil|paghe/i },
  { id: "RealEstateAgent", label: "Agenzia immobiliare", match: /immobil/i },
  { id: "SportsActivityLocation", label: "Palestra, centro sportivo", match: /palestr|fitness|sport|piscin|yoga|pilates/i },
  { id: "Organization", label: "Azienda (B2B o marchio senza negozio)" },
];

export function guessType(p: Pick<Profile, "kind" | "sector"> | null): string {
  if (!p) return "LocalBusiness";
  if (p.kind !== "locale") return "Organization";
  return SCHEMA_TYPES.find((t) => t.match?.test(p.sector ?? ""))?.id ?? "LocalBusiness";
}

/* ---------- Generatori (senza AI) ---------- */

const DAYS: Record<string, string> = { lun: "Mo", mar: "Tu", mer: "We", gio: "Th", ven: "Fr", sab: "Sa", dom: "Su" };
const pad = (t: string) => {
  const [h, m = "00"] = t.split(/[:.]/);
  return `${h.padStart(2, "0")}:${m.padEnd(2, "0").slice(0, 2)}`;
};

/**
 * Orari scritti all'italiana ("lun-ven 9-13 15-19; sab 9-12:30") nel formato schema.org ("Mo-Fr 09:00-13:00").
 * Restituisce null se non riesce a leggere qualcosa: meglio nessun orario che uno sbagliato.
 */
export function parseHours(text: string): string[] | null {
  const out: string[] = [];
  const parts = text.toLowerCase().replace(/ì/g, "i").split(/[;\n]+/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return null;
  for (const part of parts) {
    const m = part.match(/^((?:lun|mar|mer|gio|ven|sab|dom)[a-z]*\.?)(?:\s*[-–]\s*((?:lun|mar|mer|gio|ven|sab|dom)[a-z]*\.?))?\s*(?:,|:)?\s*(.+)$/);
    if (!m) return null;
    const d1 = DAYS[m[1].slice(0, 3)];
    const d2 = m[2] ? DAYS[m[2].slice(0, 3)] : null;
    const days = d2 ? `${d1}-${d2}` : d1;
    const rest = m[3].trim();
    if (/chius/.test(rest)) continue;
    const ranges = [...rest.matchAll(/(\d{1,2}(?:[:.]\d{2})?)\s*[-–]\s*(\d{1,2}(?:[:.]\d{2})?)/g)];
    if (!ranges.length) return null;
    for (const r of ranges) out.push(`${days} ${pad(r[1])}-${pad(r[2])}`);
  }
  return out.length ? out : null;
}

export function socialUrl(kind: "instagram" | "facebook" | "tiktok" | "linkedin" | "youtube", v: string): string {
  const s = v.trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  const h = s.replace(/^@/, "").replace(/^(www\.)?[a-z]+\.com\//i, "");
  return {
    instagram: `https://www.instagram.com/${h}/`,
    facebook: `https://www.facebook.com/${h}`,
    tiktok: `https://www.tiktok.com/@${h.replace(/^@/, "")}`,
    linkedin: `https://www.linkedin.com/company/${h}/`,
    youtube: `https://www.youtube.com/@${h.replace(/^@/, "")}`,
  }[kind];
}

export function siteUrl(p: Profile | null): string {
  if (!p?.website) return "";
  return /^https?:\/\//.test(p.website) ? p.website : `https://${p.website.replace(/^\/+/, "")}`;
}

/** Codice JSON-LD dell'attività, da incollare nella home del sito. */
export function jsonLd(p: Profile | null, n: Nap): { code: string; warnings: string[] } {
  const warnings: string[] = [];
  const url = siteUrl(p);
  const sameAs = (["instagram", "facebook", "tiktok", "linkedin", "youtube"] as const).map((k) => socialUrl(k, n[k])).filter(Boolean);
  const local = n.schemaType !== "Organization";
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": n.schemaType || "LocalBusiness",
    name: n.name || p?.business || "",
  };
  if (url) data.url = url;
  else warnings.push("Manca il sito: aggiungilo nel profilo dell'attività.");
  if (p?.description) data.description = p.description;
  if (n.phone) data.telephone = n.phone.replace(/\s+/g, " ").trim();
  else if (local) warnings.push("Manca il telefono.");
  if (n.email) data.email = n.email.trim();
  if (n.street || n.city) {
    data.address = {
      "@type": "PostalAddress",
      ...(n.street ? { streetAddress: n.street } : {}),
      ...(n.cap ? { postalCode: n.cap } : {}),
      ...(n.city ? { addressLocality: n.city } : {}),
      ...(n.province ? { addressRegion: n.province.toUpperCase() } : {}),
      addressCountry: "IT",
    };
  } else if (local) warnings.push("Manca l'indirizzo: per un'attività locale è il dato più importante.");
  if (n.hours) {
    const h = parseHours(n.hours);
    if (h) data.openingHours = h.length === 1 ? h[0] : h;
    else warnings.push("Non riesco a leggere gli orari: scrivili come «lun-ven 9-13 15-19; sab 9-12».");
  }
  if (n.priceRange && local) data.priceRange = n.priceRange;
  if (n.mapsLink && local) data.hasMap = n.mapsLink;
  if (n.vat) data.vatID = `IT${n.vat.replace(/\D/g, "").slice(-11)}`;
  if (p?.city && !local) data.areaServed = p.city;
  if (sameAs.length) data.sameAs = sameAs;
  else warnings.push("Aggiungi almeno un profilo social: il campo sameAs collega sito e profili.");
  const code = `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
  return { code, warnings };
}

/** Il blocco di testo da copiare uguale su sito, schede e social. */
export function napBlock(p: Profile | null, n: Nap): string {
  return [
    n.name || p?.business,
    [n.street, [n.cap, n.city].filter(Boolean).join(" ") + (n.province ? ` (${n.province.toUpperCase()})` : "")].filter((x) => x && x.trim()).join(", "),
    n.phone && `Tel. ${n.phone}`,
    n.email,
    siteUrl(p).replace(/^https?:\/\//, "").replace(/\/$/, ""),
    n.hours && `Orari: ${n.hours}`,
    n.vat && `P.IVA ${n.vat}`,
  ]
    .filter(Boolean)
    .join("\n");
}

const HOSPITALITY = /ristor|pizz|trattor|osteria|bar|cafe|caff|hotel|b&b|albergo|agritur|bistrot|pub|enotec|gelat|pasticc|terme|museo/i;

export function isHospitality(p: Pick<Profile, "sector"> | null): boolean {
  return HOSPITALITY.test(p?.sector ?? "");
}

/** Messaggi per chiedere una recensione: stesso testo per tutti i clienti, nessun premio, nessun filtro. */
export function reviewMessages(p: Profile | null, n: Nap): { id: string; label: string; subject?: string; text: string }[] {
  const biz = n.name || p?.business || "la nostra attività";
  const link = n.reviewLink || "[link alla recensione]";
  const b2b = p?.kind === "b2b";
  return [
    {
      id: "whatsapp",
      label: "WhatsApp o SMS",
      text: b2b
        ? `Buongiorno, grazie per aver lavorato con ${biz}. Se ha due minuti, una sua recensione su Google ci aiuta a farci conoscere da altre aziende: ${link}\nGrazie!`
        : `Ciao! Grazie per essere passato da ${biz} 😊 Se ti va, ci lasci una recensione su Google? Bastano 30 secondi e ci aiuta tanto: ${link}\nUn'opinione sincera, anche con un consiglio, è preziosa.`,
    },
    {
      id: "email",
      label: "Email dopo l'acquisto o il servizio",
      subject: b2b ? `Com'è andata con ${biz}?` : `Grazie da ${biz}`,
      text: b2b
        ? `Buongiorno,\n\ngrazie per averci scelto. Ci farebbe piacere sapere com'è andata: una breve recensione su Google aiuta altre aziende a conoscerci e noi a migliorare.\n\n${link}\n\nBastano un paio di minuti. Grazie,\n${biz}`
        : `Ciao,\n\ngrazie per aver scelto ${biz}. Ci racconti com'è andata? Una recensione su Google, anche breve, aiuta altre persone a trovarci e noi a migliorare.\n\n${link}\n\nGrazie di cuore,\n${biz}`,
    },
    {
      id: "banco",
      label: "Cartello al banco o sullo scontrino",
      text: `Ti siamo piaciuti? O c'è qualcosa da migliorare?\nRaccontacelo su Google: ${link}`,
    },
  ];
}

/** Bozza di risposta senza AI, in base alle stelle. */
export function replyFallback(stars: number, author: string, n: Nap, p: Profile | null): string {
  const name = author.trim().split(/\s+/)[0] || "";
  const ciao = name ? `${stars >= 4 ? "Grazie" : "Gentile"} ${name}` : stars >= 4 ? "Grazie" : "Gentile cliente";
  const biz = n.name || p?.business || "";
  const contact = n.email || n.phone;
  if (stars >= 4) return `${ciao}, che bello leggerti! Siamo felici che ti sia trovato bene. Ti aspettiamo presto.\n${biz}`;
  if (stars === 3)
    return `${ciao}, grazie per averci raccontato la tua esperienza. Prendiamo nota di quello che possiamo fare meglio${contact ? `: se ti va di dirci di più, scrivici a ${contact}` : ""}.\n${biz}`;
  return `${ciao}, ci dispiace che la tua esperienza non sia stata all'altezza. Vorremmo capire cosa è successo e rimediare${contact ? `: puoi contattarci a ${contact}?` : "."} Grazie per la segnalazione.\n${biz}`;
}

/** Testi dei profili senza AI: un punto di partenza da correggere. */
export function profileTextsFallback(p: Profile | null, n: Nap): Record<string, string> {
  const biz = n.name || p?.business || "";
  const sector = p?.sector ?? "";
  const city = n.city || p?.city || "";
  const where = city ? ` a ${city}` : "";
  const desc = p?.description ? p.description.replace(/\s+/g, " ").trim() : "";
  return {
    instagram_nome: `${biz} · ${sector}${city ? ` ${city}` : ""}`.slice(0, 64),
    instagram_bio: `${sector ? sector[0].toUpperCase() + sector.slice(1) : biz}${where}. ${desc ? desc.split(".")[0] : ""}`.trim().slice(0, 120) + "\n👇 Info e contatti",
    tiktok_bio: `${sector}${where} · ${biz}`.slice(0, 80),
    facebook: `${biz}: ${sector}${where}. ${desc}`.slice(0, 255),
    google: `${biz} è ${sector ? `un'attività di ${sector}` : "un'attività"}${where}. ${desc} Contattaci per informazioni.`.slice(0, 750),
    linkedin: `${sector}${where} · ${desc}`.slice(0, 120),
  };
}

export const PROFILE_FIELDS: { id: string; label: string; max: number; kinds?: Kind[] }[] = [
  { id: "google", label: "Descrizione della scheda Google", max: 750, kinds: ["locale", "b2b"] },
  { id: "instagram_nome", label: "Nome del profilo Instagram", max: 64, kinds: ["locale", "brand"] },
  { id: "instagram_bio", label: "Bio di Instagram", max: 150, kinds: ["locale", "brand"] },
  { id: "tiktok_bio", label: "Bio di TikTok", max: 80, kinds: ["locale", "brand"] },
  { id: "facebook", label: "Presentazione della pagina Facebook", max: 255 },
  { id: "linkedin", label: "Slogan della pagina LinkedIn", max: 120, kinds: ["b2b", "brand"] },
];
