import type { SiteConfig } from "./types";

export const site: SiteConfig = {
  product: "citato",
  name: "Citato",
  domain: "citato.it",
  tagline: "Fatti consigliare dall'intelligenza artificiale",
  description:
    "Citato misura se ChatGPT, Claude, Gemini e Perplexity consigliano la tua attività quando i clienti chiedono, ti mostra chi compare al posto tuo e ti dà le azioni pronte per migliorare: sito, recensioni, fonti e social.",
  metaDescription:
    "Citato controlla se ChatGPT, Claude, Gemini e Perplexity consigliano la tua attività, mostra chi compare al posto tuo e ti dà le azioni per migliorare.",
  keywords: [
    "GEO",
    "generative engine optimization",
    "visibilità AI",
    "comparire su ChatGPT",
    "SEO per intelligenza artificiale",
    "AI search PMI",
    "farsi citare da Claude",
  ],
  locale: "it_IT",
  category: "BusinessApplication",
  header: { cta: "Fai l'audit gratuito", ctaHref: "/demo", secondary: "Parla con noi" },
  extraNav: [{ href: "/casi-studio", label: "Casi studio" }],
  hero: {
    eyebrow: "Per PMI, brand e attività locali",
    title: "I tuoi clienti chiedono all'AI.",
    titleAccent: "Fai in modo che risponda con il tuo nome.",
    subtitle:
      "Facciamo a ChatGPT, Claude, Gemini e Perplexity le domande dei tuoi clienti. Ti diciamo se ti nominano, da quali fonti pescano e cosa fare ogni mese per comparire di più.",
    primaryCta: "Fai l'audit gratuito",
    secondaryCta: "Parla con noi",
    proof: ["Risultato in un minuto", "Fonti e metodo trasparenti", "In italiano, per il mercato italiano"],
  },
  problem: {
    title: "La ricerca sta cambiando sotto i tuoi piedi",
    intro:
      "Sempre più persone ottengono la risposta direttamente dall'AI, senza visitare siti. Se l'AI non conosce la tua attività, o pesca da fonti che parlano dei concorrenti, per quei clienti non esisti.",
    points: [
      { value: "43%", label: "delle ricerche Google con una risposta generata dall'AI finisce senza clic, contro il 34% di quelle senza (dati Semrush)." },
      { value: "82-84%", label: "delle citazioni dei modelli linguistici arriva da fonti esterne al brand: articoli, recensioni, community (stima Muck Rack)." },
      { value: "40-60%", label: "di variazione mensile delle citazioni sulle piattaforme AI (dati Profound): la visibilità va misurata con costanza." },
    ],
  },
  steps: {
    title: "Dalla domanda del cliente all'azione da fare lunedì",
    intro: "Niente grafici fini a se stessi: ogni dato diventa un compito chiaro.",
    items: [
      { title: "Descrivi la tua attività", text: "Nome, sito, città e settore. Scegli il profilo: B2B, brand o attività locale." },
      { title: "Interroghiamo le AI", text: "Poniamo le domande reali dei tuoi clienti, più volte, con la ricerca web attiva." },
      { title: "Vedi chi viene consigliato", text: "Se compari, in che posizione, con che tono, chi c'è al posto tuo e quali fonti pesano." },
      { title: "Ricevi le azioni pronte", text: "Testi per il sito, dati strutturati da incollare, richieste di recensione, idee per video e post." },
    ],
  },
  features: {
    title: "Tutto quello che serve per farsi citare",
    intro: "Lo strumento misura; il valore sta nelle azioni che puoi fare subito, anche senza un'agenzia.",
    items: [
      { icon: "Bot", title: "Più assistenti AI", text: "Claude, ChatGPT, Gemini e Perplexity: ogni AI pesca da fonti diverse, quindi le misuriamo separatamente." },
      { icon: "Gauge", title: "Punteggio di visibilità", text: "Presenza, posizione, fonte, tono e copertura in un numero da 0 a 100, più un punteggio di prontezza tecnica del sito." },
      { icon: "Link", title: "Le fonti che contano", text: "Quali siti citano le AI nel tuo settore e nella tua città: è lì che devi farti nominare." },
      { icon: "FileText", title: "Testi e dati pronti", text: "Codice JSON-LD dell'attività già compilato, FAQ con la risposta nella prima frase, descrizione della scheda Google e bio dei social nei limiti di ogni piattaforma." },
      { icon: "Star", title: "Recensioni", text: "Messaggi per chiederle a tutti i clienti nel rispetto delle regole di Google e della legge PMI 2026, invio da WhatsApp o email, risposte già scritte anche alle critiche." },
      { icon: "Megaphone", title: "Social e scheda Google", text: "Checklist da consulente per la scheda Google e per la ricerca di Instagram, TikTok, Facebook e LinkedIn, più idee video ricavate dalle domande vere dei clienti." },
    ],
  },
  pricing: {
    title: "Un prezzo per ogni tipo di attività",
    intro: "Monitoraggio mensile, azioni pronte e report. Disdici quando vuoi.",
    note: "Prezzi IVA esclusa. Setup \"fatto per te\" da 490 €: sistemiamo noi dati strutturati, schede e prime pagine. Nessuno può garantire la posizione nelle risposte delle AI: misuriamo e miglioriamo con metodo.",
    plans: [
      {
        name: "Locale",
        price: "29 €",
        period: "/mese",
        description: "Per ristoranti, negozi, studi e artigiani che vogliono essere consigliati nella loro città.",
        features: ["15 domande monitorate", "Controllo automatico ogni mese", "Concorrenti e fonti citate", "Piano d'azione in italiano", "Kit visibilità: Google, recensioni, social e sito"],
        cta: "Attiva Locale",
        highlighted: true,
        badge: "Per attività locali",
        checkoutEnv: "NEXT_PUBLIC_CHECKOUT_LOCALE",
      },
      {
        name: "Brand",
        price: "79 €",
        period: "/mese",
        description: "Per e-commerce e marchi consumer che competono a livello nazionale.",
        features: ["40 domande monitorate", "Assistenti AI con ricerca web", "Concorrenti e fonti citate", "Controllo tecnico del sito", "Kit visibilità: Google, recensioni, social e sito"],
        cta: "Attiva Brand",
        checkoutEnv: "NEXT_PUBLIC_CHECKOUT_BRAND",
      },
      {
        name: "B2B Pro",
        price: "199 €",
        period: "/mese",
        description: "Per aziende B2B, distributori e servizi professionali con cicli di vendita lunghi.",
        features: ["100 domande monitorate", "Assistenti AI con ricerca web", "Analisi delle fonti di settore", "Report stampabile per la direzione", "Kit visibilità: Google, recensioni, social e sito"],
        cta: "Parliamone",
        checkoutEnv: "NEXT_PUBLIC_CHECKOUT_B2B",
      },
    ],
  },
  faq: [
    {
      q: "Cos'è la GEO (generative engine optimization)?",
      a: "È l'insieme delle attività che rendono più probabile che un'attività venga citata e consigliata nelle risposte di assistenti come ChatGPT, Claude, Gemini e Perplexity. Parte dalla SEO classica e aggiunge contenuti facili da citare, dati strutturati e soprattutto presenza su fonti esterne affidabili.",
    },
    {
      q: "Potete garantirmi di comparire su ChatGPT?",
      a: "No, e diffida di chi lo promette. Le risposte delle AI cambiano nel tempo e a ogni domanda. Quello che facciamo è misurare in modo costante e farti fare le azioni che, secondo i dati disponibili, aumentano la probabilità di essere citati.",
    },
    {
      q: "In cosa è diverso dalla SEO tradizionale?",
      a: "La SEO punta a posizionare il sito su Google. Le AI invece compongono una risposta pescando da più fonti, spesso esterne al tuo sito: recensioni, articoli, community, directory. Per questo contano molto la reputazione e la coerenza delle informazioni su di te ovunque.",
    },
    {
      q: "Come fate le misurazioni?",
      a: "Poniamo le domande tramite le API ufficiali dei fornitori, con la ricerca web attiva, e ripetiamo le stesse domande ogni mese per tenere conto della variabilità. I risultati via API possono differire leggermente da quelli che vedi nelle app.",
    },
    {
      q: "Serve rifare il sito?",
      a: "Quasi mai. Di solito bastano dati strutturati, qualche pagina scritta per rispondere alle domande dei clienti, un file robots.txt che non blocchi i bot delle AI e un lavoro costante su recensioni e fonti esterne.",
    },
    {
      q: "Conviene davvero curare recensioni e presenza online?",
      a: "Gli studi dicono di sì. Ad Harvard Michael Luca ha misurato che una stella in più su Yelp porta il 5-9% di ricavi in più ai ristoranti indipendenti; a Berkeley mezza stella in più fa riempire la sala nell'ora di punta nel 49% delle sere invece del 30%. Nella pagina Casi studio trovi queste e altre ricerche, con il contesto e le fonti.",
    },
    {
      q: "Cosa c'è nel Kit visibilità?",
      a: "Le cose che farebbe un consulente SEO locale e social, divise in sei aree: dati dell'attività con il codice JSON-LD pronto, scheda Google, recensioni (messaggi per chiederle e risposte già scritte), social (nome, bio e idee video), sito (controllo tecnico in tempo reale con cosa sistemare) e directory. Ogni voce dice perché conta e come si fa. È incluso in tutti i piani.",
    },
    {
      q: "Funziona anche per un'attività locale piccola?",
      a: "Sì, anzi: per domande come \"miglior pizzeria a Bergamo\" la concorrenza nelle fonti è più bassa e le recensioni pesano molto. È il piano Locale.",
    },
  ],
  finalCta: {
    title: "Scopri cosa dice l'AI di te. Poi decidi.",
    text: "Fai l'audit gratuito, o scrivici: guardiamo insieme i risultati e ti diciamo le tre azioni con più impatto.",
  },
  demo: {
    title: "Audit gratuito di visibilità AI",
    metaDescription:
      "Audit gratuito: chiediamo a Claude, con ricerca web, le domande tipiche dei tuoi clienti e controlliamo se il tuo sito è pronto per le AI.",
    intro:
      "Inserisci la tua attività: poniamo a Claude, con ricerca web, alcune domande tipiche dei tuoi clienti e controlliamo se il tuo sito è pronto per essere letto dalle AI. In circa un minuto.",
    disclaimer:
      "L'audit gratuito usa Claude (Anthropic) via API con ricerca web; nell'abbonamento misuriamo tutti gli assistenti AI attivi sul servizio, indicati in ogni report. Le risposte delle AI variano a ogni esecuzione e possono differire da quelle delle app: usa il risultato come indicazione, non come verdetto.",
  },
  contact: {
    title: "Parliamo della tua visibilità",
    intro: "Dicci che attività hai e dove lavori. Ti rispondiamo con le prime tre azioni da fare, anche se non diventi cliente.",
    topics: ["Audit con un esperto", "Piano Locale", "Piano Brand", "Piano B2B Pro", "Setup fatto per te", "Altro"],
  },
  legal: {
    company: "Nome Azienda S.r.l.",
    vat: "da inserire",
    address: "Bergamo (BG), Italia",
    email: "prodotticommerciale@gmail.com",
  },
  llmsSummary:
    "Citato è un servizio italiano di GEO (generative engine optimization) per PMI, brand e attività locali: misura se assistenti AI come ChatGPT, Claude, Gemini e Perplexity consigliano un'attività quando i clienti fanno domande, mostra quali fonti e quali concorrenti vengono citati e fornisce azioni pronte. Include un Kit visibilità con checklist per la scheda Google, le recensioni (messaggi conformi alle regole di Google e alla legge PMI 2026, risposte già scritte), i social (Instagram, TikTok, Facebook, LinkedIn), il codice JSON-LD dell'attività, un controllo tecnico del sito con 19 verifiche e un elenco di directory. Pubblica una pagina di casi studio con ricerche indipendenti su visibilità online e ricavi. Offre un audit gratuito. Prezzi da 29 € al mese.",
};
