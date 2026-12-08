/*
 * Casi studio e ricerche indipendenti su visibilità online e ricavi.
 * Regola: solo studi pubblicati con fonte verificabile, numeri riportati nel loro contesto, nessun cliente inventato.
 * Verificati a dicembre 2026: quando si aggiunge o cambia un numero, aggiornare anche EVIDENCE_CHECKED.
 */

export const EVIDENCE_CHECKED = "2026-12-08";

export type Study = {
  id: string;
  /** Il numero che si legge per primo. */
  figure: string;
  /** Cosa significa il numero, in una frase. */
  claim: string;
  /** Chi, dove, come e quando è stato misurato. */
  context: string;
  /** Cosa vuol dire per un'attività che usa Citato. */
  lesson: string;
  who: string;
  year: string;
  sources: { title: string; url: string }[];
  /** Avvertenze sul metodo, per non far dire al numero più di quello che dice. */
  caveat?: string;
};

export type Chapter = { id: string; kicker: string; title: string; intro: string; studies: Study[] };

export const chapters: Chapter[] = [
  {
    id: "ricavi",
    kicker: "Capitolo 1",
    title: "Voto e recensioni spostano il fatturato",
    intro:
      "Quattro ricerche universitarie hanno isolato l'effetto delle recensioni online sui ricavi, usando dati fiscali, prenotazioni e transazioni reali. Il risultato è coerente: chi è valutato meglio, a parità di qualità, vende di più o può chiedere di più.",
    studies: [
      {
        id: "luca-yelp",
        figure: "+5-9%",
        claim: "di ricavi per ogni stella in più su Yelp.",
        context:
          "Michael Luca (Harvard Business School) ha incrociato le valutazioni Yelp dei ristoranti di Seattle con i dati fiscali del Dipartimento delle entrate dello Stato di Washington. Ha confrontato locali con voto quasi identico, arrotondato in modo diverso da Yelp, per isolare l'effetto delle stelle mostrate.",
        lesson: "Il voto che vedono i clienti è denaro. Per un'attività indipendente vale più che per una catena, che ha già un marchio noto.",
        who: "Harvard Business School",
        year: "2011",
        caveat: "L'effetto vale per i ristoranti indipendenti; per le catene lo studio non trova effetti.",
        sources: [
          { title: "HBS Working Knowledge · The Yelp Factor", url: "https://www.library.hbs.edu/working-knowledge/the-yelp-factor-are-consumer-reviews-good-for-business" },
          { title: "Harvard Magazine · HBS study finds positive Yelp reviews lead to increased business", url: "https://www.harvardmagazine.com/2011/10/hbs-study-finds-positive-yelp-reviews-lead-to-increased-business" },
        ],
      },
      {
        id: "berkeley-mezza-stella",
        figure: "49% vs 30%",
        claim: "delle sere con il tutto esaurito alle 19, per mezza stella in più.",
        context:
          "Michael Anderson e Jeremy Magruder (UC Berkeley) hanno studiato 328 ristoranti di San Francisco. Con mezza stella in più su Yelp, a parità di qualità, la probabilità di riempire la sala nell'ora di punta sale di 19 punti percentuali. Pubblicato su The Economic Journal nel 2012.",
        lesson: "Non serve passare da 3 a 5 stelle: anche mezza stella cambia quante persone ti scelgono.",
        who: "UC Berkeley",
        year: "2012",
        sources: [
          { title: "Berkeley News · Yelp reviews boost restaurant business", url: "https://news.berkeley.edu/2012/09/04/yelp-reviews-boost-restaurant-business/" },
          { title: "Anderson e Magruder · Learning from the Crowd (PDF)", url: "https://are.berkeley.edu/~mlanderson/pdf/Anderson%20and%20Magruder.pdf" },
        ],
      },
      {
        id: "cornell-hotel",
        figure: "+11,2%",
        claim: "di prezzo possibile, a parità di prenotazioni, con un punto in più di voto medio.",
        context:
          "Chris Anderson (Cornell Center for Hospitality Research) ha analizzato dati di Travelocity, STR, ReviewPro, TripAdvisor e comScore. Un punto in più nel voto degli utenti (su 5) permette di alzare il prezzo dell'11,2% mantenendo la stessa probabilità di prenotazione. E ogni 1% in più nell'indice di reputazione online si associa a prezzo medio +0,89%, occupazione +0,54% e ricavo per camera +1,42%.",
        lesson: "Per hotel e B&B la reputazione online non porta solo clienti: permette di difendere il prezzo.",
        who: "Cornell University",
        year: "2012",
        sources: [
          { title: "Cornell CHR · The Impact of Social Media on Lodging Performance (PDF)", url: "https://sha.cornell.edu/wp-content/uploads/sites/4/2019/03/anderson-social-media.pdf" },
        ],
      },
      {
        id: "spiegel-5-recensioni",
        figure: "+270%",
        claim: "di probabilità d'acquisto con 5 recensioni invece di nessuna.",
        context:
          "Lo Spiegel Research Center della Northwestern University, con PowerReviews, ha analizzato milioni di interazioni su negozi online. Le prime recensioni sono quelle che contano di più: oltre una certa soglia l'effetto di ogni recensione in più cala. E una media di 5 stelle perfette convince meno di una media alta ma realistica.",
        lesson: "Le prime 5-10 recensioni valgono più di tutte le altre: è da lì che parte il lavoro. E qualche critica gestita bene rende il voto più credibile.",
        who: "Northwestern University",
        year: "2017",
        sources: [{ title: "Spiegel Research Center · How Online Reviews Influence Sales", url: "https://spiegel.medill.northwestern.edu/how-online-reviews-influence-sales/" }],
      },
    ],
  },
  {
    id: "clienti",
    kicker: "Capitolo 2",
    title: "Come scelgono i clienti nel 2026",
    intro: "Le persone leggono le recensioni prima di scegliere e sempre più spesso chiedono un consiglio a un assistente AI invece di scorrere i risultati.",
    studies: [
      {
        id: "brightlocal-2026",
        figure: "45%",
        claim: "dei consumatori usa strumenti AI per farsi consigliare attività locali. Nel 2025 era il 6%.",
        context:
          "Local Consumer Review Survey 2026 di BrightLocal, su 1.002 adulti negli Stati Uniti (febbraio 2026). Il 97% legge le recensioni delle attività locali e l'88% di chi usa l'AI controlla le recensioni che l'assistente cita.",
        lesson: "Le AI sono già un canale per trovare attività vicine. E pescano proprio da recensioni e schede: chi non è lì, non viene consigliato.",
        who: "BrightLocal",
        year: "2026",
        caveat: "Campione statunitense: in Italia l'adozione può essere diversa, ma la direzione è la stessa.",
        sources: [{ title: "BrightLocal · Local Consumer Review Survey 2026", url: "https://www.brightlocal.com/research/local-consumer-review-survey/" }],
      },
      {
        id: "pew-ai-summary",
        figure: "8% vs 15%",
        claim: "delle visite con un clic su un risultato, con o senza il riassunto AI di Google.",
        context:
          "Pew Research Center ha osservato la navigazione di 900 adulti statunitensi a marzo 2025. Quando Google mostra un riassunto generato dall'AI, le persone cliccano molto meno sui risultati; i link dentro il riassunto vengono cliccati in circa l'1% dei casi.",
        lesson: "Sempre più spesso la risposta arriva prima dei link. Conta essere nominati nella risposta, non solo essere in prima pagina.",
        who: "Pew Research Center",
        year: "2025",
        sources: [
          {
            title: "Pew Research · Google users are less likely to click on links when an AI summary appears",
            url: "https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/",
          },
        ],
      },
      {
        id: "istat-ict-2025",
        figure: "59%",
        claim: "delle imprese italiane con almeno 10 addetti usa i social media; nel commercio il 72,8%.",
        context: "Rilevazione ISTAT «Imprese e ICT», anno 2025, pubblicata a dicembre 2025.",
        lesson: "I tuoi concorrenti sono già online. Esserci non basta più: conta essere trovati e consigliati.",
        who: "ISTAT",
        year: "2025",
        sources: [{ title: "ISTAT · Imprese e ICT, anno 2025", url: "https://www.istat.it/comunicato-stampa/imprese-e-ict-anno-2025/" }],
      },
    ],
  },
  {
    id: "classifica",
    kicker: "Capitolo 3",
    title: "Cosa decide chi compare",
    intro: "Non esistono scorciatoie a pagamento per salire nelle ricerche locali. Esistono fattori noti, e si lavora su quelli.",
    studies: [
      {
        id: "google-ranking",
        figure: "3 fattori",
        claim: "per il posizionamento locale su Google: pertinenza, distanza e notorietà.",
        context:
          "Lo dice Google nella guida del Profilo dell'attività: informazioni complete aiutano la pertinenza; la notorietà dipende da quanto l'attività è conosciuta sul web (link, articoli, directory) e anche da numero e voto delle recensioni. Non si può pagare per salire nel posizionamento locale.",
        lesson: "Scheda completa, recensioni costanti e presenza sulle fonti giuste: sono le tre leve su cui lavora il Kit visibilità di Citato.",
        who: "Google",
        year: "2026",
        sources: [{ title: "Google · Suggerimenti per migliorare il posizionamento locale", url: "https://support.google.com/business/answer/7091?hl=it" }],
      },
      {
        id: "whitespark-2026",
        figure: "N. 1",
        claim: "La categoria principale della scheda Google è il primo fattore per comparire nelle mappe.",
        context:
          "Local Search Ranking Factors 2026 di Whitespark, il sondaggio annuale tra esperti di SEO locale: la categoria principale precede di poco la distanza da chi cerca. L'edizione 2026 stima per la prima volta anche i fattori di visibilità nelle ricerche con l'AI.",
        lesson: "Scegliere la categoria più precisa è il lavoro di cinque minuti con più effetto che ci sia.",
        who: "Whitespark",
        year: "2026",
        caveat: "È un sondaggio tra professionisti, non una dichiarazione di Google.",
        sources: [{ title: "Whitespark · Local Search Ranking Factors", url: "https://whitespark.ca/local-search-ranking-factors/" }],
      },
      {
        id: "seer-aio",
        figure: "+35%",
        claim: "di clic organici per i marchi citati nei riassunti AI di Google rispetto a quelli non citati.",
        context:
          "Seer Interactive ha analizzato oltre 3.100 ricerche da giugno 2024 a settembre 2025: con il riassunto AI presente, il CTR organico dei marchi citati era 0,70% contro 0,52% dei non citati.",
        lesson: "Essere la fonte citata dall'AI recupera una parte dei clic che il riassunto toglie.",
        who: "Seer Interactive",
        year: "2025",
        caveat: "Correlazione, non prova di causa: i marchi più autorevoli tendono sia a essere citati sia a ricevere più clic. Nel 2026 Seer ha osservato una ripresa dei clic sulle ricerche con riassunto AI.",
        sources: [{ title: "Seer Interactive · AIO impact on Google CTR, settembre 2025", url: "https://www.seerinteractive.com/insights/aio-impact-on-google-ctr-september-2025-update" }],
      },
    ],
  },
];

export const lessons: { title: string; text: string; href: string; cta: string }[] = [
  {
    title: "Ogni mezza stella conta",
    text: "Chiedi la recensione a tutti i clienti, subito dopo il servizio, e rispondi a ognuna. Messaggi e risposte sono già scritti nel kit.",
    href: "/demo",
    cta: "Fai l'audit gratuito",
  },
  {
    title: "La risposta arriva prima dei link",
    text: "Citato chiede ogni mese a ChatGPT, Claude, Gemini e Perplexity le domande dei tuoi clienti e ti dice se ti nominano, in che posizione e con quali fonti.",
    href: "/#come-funziona",
    cta: "Come funziona",
  },
  {
    title: "Le basi decidono",
    text: "Categoria, scheda completa, dati coerenti, sito leggibile dai bot: una checklist con il perché e il come di ogni voce.",
    href: "/#prezzi",
    cta: "Vedi i piani",
  },
];
