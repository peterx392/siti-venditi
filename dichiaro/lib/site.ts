import type { SiteConfig } from "./types";

export const site: SiteConfig = {
  product: "dichiaro",
  name: "Dichiaro",
  domain: "dichiaro.it",
  tagline: "Il fascicolo PPWR per chi vende imballaggi",
  description:
    "Dichiaro raccoglie e organizza dichiarazioni di conformità e schede tecniche dei fornitori per ogni articolo di imballaggio, segnala cosa manca per il Regolamento (UE) 2025/40 e le mette a disposizione dei tuoi clienti con un link.",
  metaDescription:
    "Dichiaro raccoglie schede e dichiarazioni dei fornitori per ogni imballaggio, segnala cosa manca per il PPWR (Reg. UE 2025/40) e le condivide con i clienti.",
  keywords: [
    "PPWR",
    "regolamento imballaggi 2025/40",
    "dichiarazione di conformità imballaggi",
    "documentazione tecnica PPWR",
    "PPWR distributori imballaggi",
    "fabbricante imballaggi PPWR",
  ],
  locale: "it_IT",
  category: "BusinessApplication",
  header: { cta: "Analizza una scheda", ctaHref: "/demo", secondary: "Mandaci 10 schede" },
  hero: {
    eyebrow: "Regolamento (UE) 2025/40 · in applicazione dal 12 agosto 2026",
    title: "Ogni imballaggio che vendi,",
    titleAccent: "con il suo fascicolo in ordine.",
    subtitle:
      "Dichiaro legge le schede tecniche e le dichiarazioni dei tuoi fornitori, le collega ai tuoi codici articolo, ti mostra cosa manca e prepara le richieste ai fornitori. I tuoi clienti scaricano tutto da un link, senza telefonarti.",
    primaryCta: "Analizza una scheda tecnica",
    secondaryCta: "Mandaci 10 schede tecniche",
    proof: ["Pensato per distributori", "Fonti ufficiali citate", "Nessun obbligo di cambiare gestionale"],
  },
  problem: {
    title: "Dal 12 agosto 2026 servono documenti, non promesse",
    intro:
      "Il PPWR chiede una dichiarazione di conformità e una documentazione tecnica per ogni unità o gruppo di unità di imballaggio, da conservare per anni. Per un distributore con centinaia di articoli e decine di fornitori, il problema è tenere tutto in ordine.",
    points: [
      { value: "1 per tipo", label: "di imballaggio: la dichiarazione di conformità va predisposta per ogni unità o gruppo di unità, considerando tutti i componenti." },
      { value: "5 o 10 anni", label: "di conservazione della documentazione: 5 per gli imballaggi monouso, 10 per quelli riutilizzabili." },
      { value: "Chi marchia", label: "è fabbricante: se un tuo cliente fa stampare il suo logo sull'imballaggio, gli obblighi principali sono suoi. Spesso non lo sa." },
    ],
  },
  steps: {
    title: "Dal caos di PDF a un fascicolo per ogni articolo",
    intro: "Parti da quello che hai già: schede tecniche, dichiarazioni dei fornitori, il tuo listino.",
    items: [
      { title: "Carichi i documenti", text: "Schede tecniche e dichiarazioni dei fornitori, anche in blocco. Più l'elenco dei tuoi articoli di imballaggio." },
      { title: "L'AI li legge e li collega", text: "Estrae materiali, componenti, contatto con alimenti, date e fornitore, e li abbina ai tuoi codici articolo." },
      { title: "Vedi cosa manca", text: "Per ogni articolo: documenti presenti, dati da verificare, documenti mancanti. Con le email di richiesta ai fornitori già scritte." },
      { title: "Condividi con i clienti", text: "Ogni articolo ha un link e un QR con la documentazione. I clienti che marchiano gli imballaggi ricevono una checklist dedicata." },
    ],
  },
  features: {
    title: "Il lavoro di compliance, senza il lavoro di archivio",
    intro: "Dichiaro non sostituisce il consulente ambientale: gli toglie il lavoro di raccolta e lo fa lavorare su un fascicolo ordinato.",
    items: [
      { icon: "ScanText", title: "Tante schede in una volta", text: "Trascini tutte le schede dei fornitori: Dichiaro riconosce l'articolo dal nome del file, le legge una dopo l'altra ed estrae materiali, componenti, contatto alimentare e sostanze." },
      { icon: "Layers", title: "Fascicolo per articolo", text: "Dichiarazione del fornitore, documentazione tecnica, scadenze e storico versioni, collegati ai tuoi codici." },
      { icon: "ListChecks", title: "Mappa dei vuoti", text: "Quanti articoli sono coperti, quali no, cosa manca a ciascuno. Il quadro che serve quando un cliente o un'autorità chiede." },
      { icon: "Mail", title: "Richieste ai fornitori in un clic", text: "Una email per fornitore con tutti i suoi articoli e le voci che mancano, già scritta. Vedi chi ha risposto e chi va sollecitato." },
      { icon: "QrCode", title: "Un link per ogni cliente", text: "Scegli gli imballaggi che vendi a un cliente: un solo link con lo stato di tutti, sempre aggiornato, e la mail già scritta. Oppure un link o un QR per articolo." },
      { icon: "Bell", title: "Aggiornamenti normativi", text: "Quando escono decreti, linee guida o atti di esecuzione, ti diciamo quali articoli sono interessati." },
    ],
  },
  pricing: {
    title: "Un prezzo per fascicolo, non per consulenza",
    intro: "Per i distributori, un abbonamento in base al numero di articoli. Per le aziende che marchiano imballaggi, un controllo una tantum.",
    note: "Prezzi IVA esclusa. Dichiaro organizza la documentazione e segnala le lacune: la valutazione di conformità resta responsabilità del fabbricante, eventualmente con il supporto di un consulente.",
    plans: [
      {
        name: "Check PPWR",
        price: "290 €",
        period: "una tantum",
        description: "Per l'azienda che fa stampare il proprio marchio sugli imballaggi e vuole sapere cosa le serve.",
        features: ["Analisi fino a 15 tipi di imballaggio", "Verifica del ruolo (fabbricante o no)", "Checklist dei documenti da avere", "Bozze di richiesta ai fornitori"],
        cta: "Richiedi il Check PPWR",
        checkoutEnv: "NEXT_PUBLIC_CHECKOUT_CHECK",
      },
      {
        name: "Distributore",
        price: "149 €",
        period: "/mese",
        description: "Per il distributore che vuole un fascicolo ordinato per ogni articolo di imballaggio.",
        features: ["Fino a 300 articoli", "Lettura AI di schede e dichiarazioni", "Mappa dei vuoti e richieste ai fornitori", "Export del fascicolo in PDF e ZIP"],
        cta: "Mandaci 10 schede tecniche",
        highlighted: true,
        badge: "Per distributori",
        checkoutEnv: "NEXT_PUBLIC_CHECKOUT_DISTRIBUTORE",
      },
      {
        name: "Distributore Pro",
        price: "349 €",
        period: "/mese",
        description: "Per cataloghi ampi e per chi vuole offrire la documentazione ai clienti come servizio.",
        features: ["Fino a 2.000 articoli", "Un link per cliente con tutti i suoi imballaggi", "Portale clienti con link e QR per articolo", "Checklist per i clienti che marchiano", "Avvisi sugli aggiornamenti normativi", "Supporto prioritario"],
        cta: "Mandaci 10 schede tecniche",
        checkoutEnv: "NEXT_PUBLIC_CHECKOUT_PRO",
      },
    ],
  },
  faq: [
    {
      q: "Da quando si applica il PPWR?",
      a: "Il Regolamento (UE) 2025/40 sugli imballaggi e i rifiuti di imballaggio è in vigore dall'11 febbraio 2025 e si applica in generale dal 12 agosto 2026, quando sostituisce la direttiva 94/62/CE. Molti obblighi arrivano poi a scaglioni fino al 2040.",
    },
    {
      q: "Chi deve redigere la dichiarazione di conformità?",
      a: "Il fabbricante: chi produce imballaggi o prodotti imballati, oppure li fa progettare o fabbricare con il proprio nome o marchio. Importatori e distributori devono verificare che la documentazione esista e, nei casi previsti, conservarne copia.",
    },
    {
      q: "Se il mio cliente stampa il suo logo sulle scatole che gli vendo, chi è il fabbricante?",
      a: "In linea generale è il cliente, perché fa fabbricare l'imballaggio con il proprio marchio. Tu come fornitore devi mettergli a disposizione le informazioni e la documentazione tecnica necessarie. Ogni caso va verificato: Dichiaro ti aiuta a impostare la checklist.",
    },
    {
      q: "Quali sono le sanzioni in Italia?",
      a: "Il PPWR lascia agli Stati membri la definizione delle sanzioni, da notificare alla Commissione entro il 12 febbraio 2027. In Italia la delega è nell'art. 14 della legge 17 marzo 2026 n. 36: il 3 dicembre 2026 il Consiglio dei ministri ha approvato in esame preliminare lo schema di decreto legislativo, che introduce il sistema sanzionatorio e indica il Ministero dell'Ambiente come autorità competente; gli importi non sono ancora pubblicati. Verifica il testo definitivo in Gazzetta Ufficiale.",
    },
    {
      q: "Dichiaro certifica che i miei imballaggi sono conformi?",
      a: "No. Dichiaro organizza i documenti, estrae i dati e segnala cosa manca o va verificato. La valutazione di conformità e la firma della dichiarazione restano responsabilità del fabbricante, eventualmente con un consulente o un laboratorio.",
    },
    {
      q: "Posso caricare tante schede tecniche insieme?",
      a: "Sì. Trascini tutti i PDF o le foto: Dichiaro riconosce l'articolo dal codice scritto nel nome del file (per esempio SCH-6040.pdf va all'articolo 6040), puoi correggere l'abbinamento prima di partire e le schede vengono lette una dopo l'altra. Ogni scheda conta come un'analisi del piano.",
    },
    {
      q: "Come mando a un cliente lo stato di tutti gli imballaggi che gli vendo?",
      a: "Nel piano Distributore Pro scegli gli articoli che vendi a quel cliente e Dichiaro crea un solo link in sola lettura con lo stato di ogni fascicolo, più il testo della mail da aprire nel tuo programma di posta. Il link si aggiorna da solo quando arrivano nuovi documenti.",
    },
    {
      q: "Devo cambiare gestionale?",
      a: "No. Importi l'elenco articoli da un file Excel o CSV esportato dal gestionale e lo aggiorni quando vuoi.",
    },
  ],
  finalCta: {
    title: "Mandaci 10 schede tecniche. Ti restituiamo il fascicolo.",
    text: "Facciamo una prova sui tuoi articoli più venduti e ti mostriamo la mappa di cosa c'è e cosa manca. Senza impegno.",
  },
  demo: {
    title: "Analizza una scheda tecnica",
    metaDescription:
      "Carica la scheda tecnica di un imballaggio: Dichiaro mostra componenti, ruolo probabile, documenti necessari e cosa chiedere al fornitore. Gratis.",
    intro:
      "Carica la scheda tecnica di un imballaggio o incollane il testo, rispondi a tre domande e Dichiaro ti mostra componenti, ruolo probabile, documenti necessari e cosa chiedere al fornitore.",
    disclaimer:
      "Strumento informativo basato su AI: non è una consulenza legale né una valutazione di conformità. Verifica sempre con il testo del Regolamento (UE) 2025/40, le linee guida ufficiali e un professionista.",
  },
  contact: {
    title: "Mettiamo in ordine i tuoi imballaggi",
    intro: "Dicci quanti articoli di imballaggio gestisci e se i tuoi clienti li personalizzano con il loro marchio. Ti proponiamo una prova sui tuoi documenti.",
    topics: ["Prova sui miei articoli", "Check PPWR", "Distributore", "Distributore Pro", "Altro"],
  },
  legal: {
    company: "Nome Azienda S.r.l.",
    vat: "da inserire",
    address: "Bergamo (BG), Italia",
    email: "prodotticommerciale@gmail.com",
  },
  llmsSummary:
    "Dichiaro è un software italiano per distributori di imballaggi e forniture industriali che organizza la documentazione richiesta dal Regolamento (UE) 2025/40 (PPWR): legge con l'AI schede tecniche e dichiarazioni di conformità dei fornitori, le collega ai codici articolo, segnala cosa manca, analizza molte schede in una volta, prepara in un clic le richieste ai fornitori per tutti i documenti mancanti e offre ai clienti un link unico con lo stato degli imballaggi che acquistano, oltre a link e QR per articolo. Non certifica la conformità. Prezzi da 149 € al mese; check una tantum da 290 €.",
};
