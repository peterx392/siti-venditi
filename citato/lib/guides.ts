import type { Guide } from "./types";

export const guides: Guide[] = [
  {
    slug: "comparire-risposte-chatgpt-claude-guida-geo",
    seoTitle: "Comparire nelle risposte di ChatGPT e Claude",
    title: "Come comparire nelle risposte di ChatGPT e Claude: guida GEO per PMI",
    description:
      "Cos'è la generative engine optimization, come scelgono le fonti gli assistenti AI e le azioni concrete per farsi citare, anche con budget piccoli.",
    updated: "2026-12-06",
    readingMinutes: 9,
    answer:
      "Per comparire nelle risposte di ChatGPT, Claude, Gemini e Perplexity servono tre cose: un sito leggibile dai loro bot, contenuti che rispondono in modo diretto alle domande dei clienti e, soprattutto, menzioni coerenti su fonti esterne affidabili come recensioni, articoli, directory e community. Gli assistenti compongono la risposta pescando da più fonti, spesso diverse da quelle che Google mette in prima pagina.",
    takeaways: [
      "La GEO parte dalla SEO ma conta di più la reputazione fuori dal tuo sito.",
      "Ogni assistente pesca da fonti diverse: va misurato separatamente.",
      "Contenuti \"risposta prima\", con dati e frasi autosufficienti, sono più facili da citare.",
      "Le citazioni cambiano molto da un mese all'altro: serve misurare con costanza.",
      "Nessuno può garantire una posizione: diffida di chi lo promette.",
    ],
    sections: [
      {
        heading: "Cos'è la GEO",
        body: [
          "La generative engine optimization (GEO) è il lavoro che rende più probabile che un'attività venga citata, nominata e consigliata nelle risposte generate dall'AI. Il termine nasce da una ricerca accademica del 2023 che ha misurato quanto alcune modifiche ai contenuti aumentassero la visibilità nelle risposte dei motori generativi.",
          "Rispetto alla SEO cambia l'obiettivo: non più solo il clic su un link, ma essere il nome che l'assistente suggerisce. È importante perché sempre più ricerche finiscono senza clic: secondo dati Semrush, il 43% delle ricerche Google con una risposta generata dall'AI si chiude senza clic, contro il 34% delle altre.",
        ],
      },
      {
        heading: "Come scelgono le fonti gli assistenti",
        body: [
          "Quando serve un'informazione aggiornata, l'assistente scompone la domanda in più ricerche, recupera pagine da uno o più indici, le legge e cita i passaggi utili. I risultati non coincidono con Google: un'analisi Ahrefs su oltre 118.000 ricerche fatte da ChatGPT ha trovato che solo una piccola parte dei risultati usati compare nella top 10 di Google.",
          "Le fonti esterne pesano moltissimo. Una stima di Muck Rack, riportata da una ricerca su 190 PMI italiane, indica che tra l'82 e l'84% delle citazioni dei modelli linguistici proviene da earned media, cioè da ciò che altri scrivono di te.",
        ],
      },
      {
        heading: "Le azioni che funzionano",
        body: ["In ordine di impatto per una PMI:"],
        list: [
          "Non bloccare i bot di ricerca delle AI nel robots.txt e rendi il testo leggibile senza JavaScript.",
          "Aggiungi dati strutturati JSON-LD (Organization o LocalBusiness, Product, FAQPage).",
          "Scrivi pagine che rispondono subito alle domande vere dei clienti, con dati precisi e frasi che stanno in piedi da sole.",
          "Usa lo stesso nome, la stessa descrizione e gli stessi dati di contatto ovunque.",
          "Fatti nominare dove l'AI pesca nel tuo settore: recensioni, directory, testate di settore, community.",
          "Aggiorna i contenuti con regolarità e mostra la data di aggiornamento.",
          "Misura ogni mese le stesse domande sugli stessi assistenti.",
        ],
      },
      {
        heading: "Cosa evitare",
        body: [
          "Testo nascosto con istruzioni per le AI, recensioni false, post finti nelle community. Oltre a essere scorretti, sono vietati dalle regole europee sulle pratiche commerciali sleali e possono bruciare la reputazione che stai cercando di costruire.",
        ],
      },
    ],
    faq: [
      {
        q: "La SEO serve ancora?",
        a: "Sì. Se il tuo sito non è nell'indice da cui l'assistente recupera le pagine, non può essere letto né citato. La GEO si aggiunge alla SEO, non la sostituisce.",
      },
      {
        q: "Quanto tempo serve per vedere risultati?",
        a: "Le modifiche tecniche agiscono in settimane; reputazione e menzioni esterne richiedono mesi. Le citazioni oscillano molto da un mese all'altro, quindi conta la tendenza, non la singola misura.",
      },
      {
        q: "Serve un file llms.txt?",
        a: "È facoltativo e non sostituisce il resto. Male non fa: è un riassunto del sito pensato per gli assistenti AI.",
      },
    ],
    sources: [
      { title: "Agenda Digitale: GEO per PMI, ricerca su 190 imprese italiane", url: "https://www.agendadigitale.eu/?p=287379" },
      { title: "Ahrefs: ChatGPT è alimentato da Google? 118.931 ricerche analizzate", url: "https://ahrefs.com/blog/is-chatgpt-really-powered-by-google/" },
      { title: "HubSpot: SEO e AI, dati sulle ricerche senza clic", url: "https://blog.hubspot.com/marketing/seo-ai-trends" },
      { title: "CXL: cosa dice la ricerca sulla GEO", url: "https://cxl.com/blog/generative-engine-optimization-geo-what-it-is-and-what-the-research-says-works/" },
      { title: "Trustmary: strumenti di visibilità AI e variabilità delle citazioni", url: "https://trustmary.com/blog/best-ai-search-visibility-tools/" },
    ],
  },
  {
    slug: "bot-ai-robots-txt-gptbot-claudebot",
    seoTitle: "Bot delle AI nel robots.txt: quali lasciare aperti",
    title: "I bot delle AI nel robots.txt: quali lasciare aperti",
    description:
      "GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot e gli altri: a cosa serve ciascun bot e come configurare il robots.txt per essere trovati senza rinunciare al controllo.",
    updated: "2026-12-06",
    readingMinutes: 5,
    answer:
      "OpenAI e Anthropic usano bot separati per l'addestramento, per l'indicizzazione di ricerca e per le visite chieste dagli utenti. Se vuoi comparire nelle risposte, lascia aperti almeno i bot di ricerca e quelli per le richieste degli utenti (OAI-SearchBot e ChatGPT-User; Claude-SearchBot e Claude-User). Bloccare il bot di addestramento non blocca gli altri.",
    takeaways: [
      "Addestramento, ricerca e richieste utente usano bot diversi.",
      "Bloccare la ricerca riduce direttamente la visibilità nelle risposte.",
      "Puoi bloccare l'addestramento e lasciare aperta la ricerca.",
      "Controlla anche i blocchi generici (User-agent: *) e i firewall anti-bot.",
    ],
    sections: [
      {
        heading: "I bot principali",
        body: ["Ecco a cosa serve ciascuno:"],
        list: [
          "GPTBot (OpenAI): raccoglie contenuti per addestrare i modelli.",
          "OAI-SearchBot (OpenAI): indicizza i siti per la ricerca di ChatGPT. OpenAI indica che i siti che lo bloccano non compaiono nelle risposte di ricerca, salvo alcuni link di navigazione.",
          "ChatGPT-User (OpenAI): visita le pagine quando un utente lo chiede.",
          "ClaudeBot (Anthropic): raccoglie contenuti per l'addestramento; bloccarlo esclude i contenuti futuri dai dati di addestramento.",
          "Claude-SearchBot (Anthropic): indicizza i contenuti per migliorare i risultati di ricerca; bloccarlo può ridurre visibilità e accuratezza nelle risposte.",
          "Claude-User (Anthropic): recupera le pagine quando un utente fa una domanda che le richiede.",
          "PerplexityBot e Perplexity-User: l'equivalente per Perplexity.",
        ],
      },
      {
        heading: "Un robots.txt di partenza",
        body: [
          "Se vuoi essere trovato e citato, puoi lasciare tutto aperto e bloccare solo le aree private. Se preferisci non contribuire all'addestramento, blocca solo GPTBot e ClaudeBot e lascia aperti i bot di ricerca e utente. Esempio: User-agent: GPTBot con Disallow: /, poi User-agent: ClaudeBot con Disallow: /, e infine User-agent: * con Allow: /.",
          "Attenzione anche ai servizi di protezione anti-bot e ai firewall del tuo hosting: a volte bloccano i bot AI anche se il robots.txt li permette.",
        ],
      },
      {
        heading: "Come verificarlo",
        body: [
          "Apri tuosito.it/robots.txt e cerca gruppi con Disallow: / associati a questi bot o a User-agent: *. L'audit gratuito di Citato fa questo controllo in automatico.",
        ],
      },
    ],
    faq: [
      {
        q: "Bloccare GPTBot mi fa sparire da ChatGPT?",
        a: "No: GPTBot riguarda l'addestramento. Per la ricerca di ChatGPT conta OAI-SearchBot.",
      },
      {
        q: "Serve un robots.txt diverso per ogni AI?",
        a: "No, basta un unico file con gruppi per i bot che vuoi trattare in modo diverso.",
      },
    ],
    sources: [
      { title: "Anthropic: robot di crawling e come gestirli", url: "https://support.claude.com/en/articles/8896518" },
      { title: "Search Engine Land: come Anthropic separa i bot di Claude", url: "https://searchengineland.com/anthropic-claude-bots-470171" },
      { title: "Search Engine Journal: i bot di Claude e le scelte nel robots.txt", url: "https://www.searchenginejournal.com/anthropics-claude-bots-make-robots-txt-decisions-more-granular/568253/" },
    ],
  },
  {
    slug: "attivita-locali-ai-recensioni-fonti",
    seoTitle: "Attività locali e AI: recensioni e fonti",
    title: "Attività locali e AI: perché recensioni e fonti esterne contano più del sito",
    description:
      "Da dove pescano gli assistenti AI quando qualcuno chiede un ristorante, un negozio o un artigiano, e cosa può fare un'attività locale per essere consigliata.",
    updated: "2026-12-06",
    readingMinutes: 6,
    answer:
      "Quando qualcuno chiede all'AI un'attività nella sua città, la risposta si basa soprattutto su fonti esterne: recensioni, mappe, social, community e testate locali. Per essere consigliata, un'attività locale deve avere una scheda Google completa, molte recensioni recenti con risposte, informazioni identiche ovunque e qualche menzione su fonti autorevoli della zona.",
    takeaways: [
      "Gli assistenti citano molto community, video, social e piattaforme di recensioni.",
      "Ogni assistente ha fonti preferite diverse.",
      "Le recensioni sulle pagine dell'attività contano, non solo gli aggregatori.",
      "Nome, indirizzo e orari devono essere identici ovunque.",
    ],
    sections: [
      {
        heading: "Da dove pescano le AI",
        body: [
          "Un'analisi di Peec AI su 30 milioni di fonti citate da ChatGPT, Google AI Mode, Gemini, Perplexity e AI Overviews ha trovato Reddit, YouTube e LinkedIn tra i domini più citati, con piattaforme di recensioni come Yelp e G2 molto presenti nelle domande di consiglio. Secondo lo stesso studio Google tende a pescare anche da Facebook e Yelp.",
          "Un'analisi di Yotpo indica che in Google AI Mode sei dei dieci domini più citati sono social o marketplace, e che le recensioni pubblicate sulle pagine dei brand contano molto più degli aggregatori di sole recensioni.",
        ],
      },
      {
        heading: "Ogni assistente fa a modo suo",
        body: [
          "Le differenze sono grandi. In uno studio britannico su migliaia di risposte sui beni di consumo, Claude non ha mai citato Reddit e ChatGPT lo ha fatto raramente, mentre Gemini e le AI Overviews di Google lo citavano spesso. Per questo ha senso misurare ogni assistente separatamente invece di inseguire una regola unica.",
        ],
      },
      {
        heading: "Il piano per un'attività locale",
        body: ["Cinque mosse, in ordine:"],
        list: [
          "Completa la scheda Google: categorie, orari, foto, servizi, link al sito.",
          "Chiedi recensioni ai clienti soddisfatti, con regolarità, e rispondi a tutte.",
          "Rendi identici nome, indirizzo, telefono e orari su sito, social e portali.",
          "Cerca menzioni locali vere: giornali, guide, associazioni, eventi.",
          "Pubblica brevi video che rispondono alle domande dei clienti (prezzi, come prenotare, cosa ordinare).",
        ],
      },
      {
        heading: "Le recensioni, ma vere",
        body: [
          "Le norme europee sulle pratiche commerciali sleali vietano di pubblicare o commissionare recensioni false. Oltre al rischio legale, le recensioni inventate si riconoscono e minano la fiducia. Meglio un sistema semplice e costante per chiederle ai clienti reali.",
        ],
      },
    ],
    faq: [
      {
        q: "Serve un sito per essere consigliati dall'AI?",
        a: "Aiuta molto, perché è la fonte ufficiale delle tue informazioni, ma per un'attività locale scheda Google e recensioni pesano spesso di più.",
      },
      {
        q: "Quante recensioni servono?",
        a: "Non esiste un numero magico: conta essere in linea o sopra i concorrenti della zona, con recensioni recenti e risposte puntuali.",
      },
    ],
    sources: [
      { title: "Search Engine Land: le AI citano soprattutto Reddit, YouTube e LinkedIn", url: "https://searchengineland.com/ai-search-engines-cite-reddit-youtube-and-linkedin-most-study-473138" },
      { title: "Yotpo: le AI pescano dalle stesse fonti?", url: "https://www.yotpo.com/blog/do-all-ai-engines-feed-from-the-same-sources/" },
      { title: "Marketing Week: Reddit e AI search, più complicato del previsto", url: "https://marketingweek.com/reddit-ai-search-complicated" },
      { title: "Agenda Digitale: GEO per PMI", url: "https://www.agendadigitale.eu/?p=287379" },
    ],
  },
];
