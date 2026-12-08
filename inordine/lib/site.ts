import type { SiteConfig } from "./types";

export const site: SiteConfig = {
  product: "inordine",
  name: "Inordine",
  domain: "inordine.it",
  tagline: "Gli ordini dei clienti, già nel gestionale",
  description:
    "Inordine legge gli ordini che arrivano via email, PDF, foto e WhatsApp, trova i codici articolo giusti nel tuo catalogo e li prepara per il gestionale. Tu confermi con un clic.",
  metaDescription:
    "Inordine legge gli ordini da email, PDF e foto, abbina i codici del tuo catalogo e li prepara per il gestionale. Tu controlli e confermi con un clic.",
  keywords: [
    "automazione inserimento ordini",
    "ordini da email a gestionale",
    "estrazione ordini PDF",
    "AI per distributori",
    "importazione ordini Danea Easyfatt",
    "order entry automation PMI",
  ],
  locale: "it_IT",
  category: "BusinessApplication",
  header: { cta: "Prova con un ordine", ctaHref: "/demo", secondary: "Mandaci 10 ordini" },
  hero: {
    eyebrow: "Per grossisti e distributori B2B",
    title: "Smetti di ricopiare gli ordini.",
    titleAccent: "Confermali e basta.",
    subtitle:
      "Inordine legge email, PDF e foto degli ordini, riconosce cliente, articoli e quantità, abbina i codici del tuo catalogo e prepara l'ordine per il gestionale. Un operatore controlla e conferma: niente entra senza una persona.",
    primaryCta: "Prova con un tuo ordine",
    secondaryCta: "Mandaci 10 ordini veri",
    proof: ["File pronti per il tuo gestionale", "Conferma umana sempre", "Archivio dati in UE"],
  },
  problem: {
    title: "L'inserimento manuale costa più di quanto sembra",
    intro:
      "Ogni cliente ordina a modo suo. Qualcuno in ufficio legge, cerca i codici, ricopia. È lavoro che non fa crescere l'azienda, e un solo codice sbagliato vuol dire una spedizione da rifare.",
    points: [
      { value: "330 ore", label: "all'anno se ricevi 15 ordini al giorno da 6 minuti l'uno, su 220 giorni lavorativi. Calcola i tuoi numeri qui sotto." },
      { value: "4 formati", label: "email libere, PDF dei gestionali dei clienti, foto di fogli scritti a mano, messaggi WhatsApp." },
      { value: "1 codice", label: "sbagliato basta per un reso, una seconda spedizione e un cliente meno contento." },
    ],
  },
  steps: {
    title: "Dall'email al gestionale in quattro passaggi",
    intro: "Nessun cambio di abitudini per i tuoi clienti: continuano a ordinare come fanno oggi.",
    items: [
      {
        title: "Legge la casella ordini",
        text: "Colleghi la casella (Gmail, Outlook o PEC inoltrata). Un filtro capisce quali messaggi sono ordini e ignora il resto.",
      },
      {
        title: "Estrae i dati",
        text: "Cliente, riferimento, righe, quantità, unità di misura, date di consegna e note. Anche da PDF scansionati e foto.",
      },
      {
        title: "Trova i codici giusti",
        text: "Abbina ogni riga al tuo catalogo usando descrizioni, storico ordini del cliente e alias imparati dalle correzioni.",
      },
      {
        title: "Tu confermi, lui esporta",
        text: "Vedi l'ordine già compilato con i dubbi evidenziati. Confermi e l'ordine va nel gestionale o in un file da importare.",
      },
    ],
  },
  features: {
    title: "Pensato per chi lavora con migliaia di codici",
    intro: "Non è un semplice lettore di PDF: il valore sta nell'abbinare l'ordine al tuo catalogo, come farebbe il tuo miglior operatore.",
    items: [
      { icon: "Inbox", title: "Tutti i canali", text: "Email, allegati PDF ed Excel, foto da smartphone, messaggi inoltrati da WhatsApp." },
      { icon: "Search", title: "Abbinamento intelligente", text: "\"Il solito nastro\" diventa il codice che quel cliente compra sempre. Ogni correzione insegna qualcosa." },
      { icon: "ShieldCheck", title: "Conferma umana", text: "Le righe incerte sono evidenziate. Nessun ordine entra nel gestionale senza un clic di un operatore." },
      { icon: "Plug", title: "Il tuo gestionale", text: "Export XML per Danea Easyfatt e CSV per ogni gestionale che importa da file (TeamSystem, Zucchetti e altri). Collegamenti diretti solo nel piano Su misura, dopo una verifica." },
      { icon: "FileCheck2", title: "Certificazioni ai clienti", text: "Dallo storico ordini di ogni cliente Inordine trova da quale fornitore arrivava ogni prodotto e prepara la mail con schede tecniche, schede di sicurezza e dichiarazioni. Tu controlli e la mandi." },
      { icon: "BarChart3", title: "Numeri chiari", text: "Ordini processati, minuti risparmiati, righe abbinate al primo colpo. Per capire subito se ripaga." },
      { icon: "Lock", title: "Privacy seria", text: "Archivio dati in UE, contratto da responsabile del trattamento, fornitori AI che non usano i tuoi dati per addestrare i modelli." },
    ],
  },
  pricing: {
    title: "Paghi in base agli ordini, non ai posti utente",
    intro: "Ti abboni online e parti subito: carichi il catalogo, incolli il primo ordine e vedi la bozza. Disdici quando vuoi.",
    note: "Prezzi IVA esclusa. Avvio assistito facoltativo da 990 €: colleghiamo la casella, importiamo il catalogo e tariamo l'abbinamento sui tuoi ordini.",
    plans: [
      {
        name: "Start",
        price: "149 €",
        period: "/mese",
        description: "Per chi riceve qualche ordine al giorno e vuole togliersi il lavoro più noioso.",
        features: ["Fino a 300 ordini al mese", "Catalogo fino a 5.000 articoli", "Memoria delle correzioni per cliente", "Certificazioni dei prodotti ai clienti in un clic", "Export CSV o XML per il gestionale", "Supporto via email"],
        cta: "Inizia il pilota",
        checkoutEnv: "NEXT_PUBLIC_CHECKOUT_START",
      },
      {
        name: "Pro",
        price: "299 €",
        period: "/mese",
        description: "Per distributori con un ufficio ordini vero e centinaia di clienti.",
        features: [
          "Fino a 1.000 ordini al mese",
          "Indirizzo email a cui inoltrare gli ordini",
          "Memoria delle correzioni per cliente",
          "Certificazioni dei prodotti ai clienti in un clic",
          "Export CSV o XML per il gestionale",
          "Supporto prioritario",
        ],
        cta: "Inizia il pilota",
        highlighted: true,
        badge: "Per uffici ordini strutturati",
        checkoutEnv: "NEXT_PUBLIC_CHECKOUT_PRO",
      },
      {
        name: "Su misura",
        price: "Da 590 €",
        period: "/mese",
        description: "Volumi alti, più sedi, gestionali personalizzati o regole di business complesse.",
        features: ["Ordini oltre 1.000 al mese", "Integrazioni dedicate", "Ambiente separato", "Referente dedicato"],
        cta: "Parliamone",
      },
    ],
  },
  faq: [
    {
      q: "Cosa succede se l'AI sbaglia un codice?",
      a: "Ogni riga ha un livello di confidenza: le righe incerte sono evidenziate e propongono alternative. L'operatore conferma o corregge, e la correzione viene ricordata per i prossimi ordini di quel cliente. Nessun ordine entra nel gestionale senza conferma.",
    },
    {
      q: "Dove finiscono i dati?",
      a: "Ordini e catalogo sono archiviati su server in Unione Europea; l'elaborazione AI avviene tramite le API del fornitore del modello, con condizioni commerciali che escludono l'uso dei dati per l'addestramento. Firmiamo un contratto da responsabile del trattamento (DPA).",
    },
    {
      q: "Funziona con il mio gestionale?",
      a: "Sì, se il gestionale importa gli ordini da file. Inordine genera un file XML per Danea Easyfatt e un CSV per gli altri gestionali, così l'operatore carica l'ordine invece di ricopiarlo. Un collegamento diretto via API si valuta nel piano Su misura, solo dopo aver verificato che il gestionale lo permetta.",
    },
    {
      q: "I miei clienti devono cambiare modo di ordinare?",
      a: "No. Continuano a mandare email, PDF o foto come fanno oggi. È proprio questo il punto.",
    },
    {
      q: "Posso mandare ai clienti le certificazioni dei prodotti che gli ho venduto?",
      a: "Sì. Importi da chi compri cosa (l'export acquisti del gestionale) e carichi schede tecniche, schede di sicurezza, dichiarazioni di conformità e certificati. Per ogni cliente Inordine prende i prodotti degli ordini confermati, abbina il fornitore dell'ultimo acquisto prima della vendita e prepara la mail con un link ai documenti e lo ZIP da allegare. Segnala anche chi deve ricevere una revisione nuova, per esempio una scheda di sicurezza aggiornata, che per il regolamento REACH va data a chi ha ricevuto il prodotto nei 12 mesi precedenti. La mail la controlli e la mandi tu.",
    },
    {
      q: "Quanto ci vuole per partire?",
      a: "Da soli bastano pochi minuti: carichi il catalogo in CSV e incolli il primo ordine. Con l'avvio assistito colleghiamo noi la casella e tariamo l'abbinamento sui tuoi ordini reali in una o due settimane.",
    },
    {
      q: "Quanto costa davvero?",
      a: "Da 149 € al mese, senza vincoli, in base al numero di ordini. L'avvio assistito da 990 € è facoltativo. Il calcolatore in questa pagina ti mostra in pochi secondi se il risparmio di tempo copre il costo.",
    },
  ],
  finalCta: {
    title: "Mandaci 10 ordini veri. Ti mostriamo il risultato.",
    text: "Prepariamo una prova sui tuoi documenti, con il tuo catalogo, e ti diciamo quanto tempo risparmieresti. Senza impegno.",
  },
  demo: {
    title: "Prova Inordine su un ordine",
    intro:
      "Incolla il testo di un'email d'ordine o carica un PDF o una foto. Inordine estrae le righe e le abbina a un catalogo di esempio di forniture industriali.",
    disclaimer:
      "Demo con catalogo d'esempio e limiti giornalieri. Non caricare documenti con dati personali di terzi. I risultati vanno verificati: nel prodotto reale ogni ordine passa sempre da una conferma umana.",
  },
  contact: {
    title: "Parliamo dei tuoi ordini",
    intro: "Raccontaci quanti ordini ricevi e con che gestionale lavori. Ti proponiamo un pilota sui tuoi documenti reali.",
    topics: ["Voglio un pilota sui miei ordini", "Piano Start", "Piano Pro", "Piano Su misura", "Altro"],
  },
  legal: {
    company: "Nome Azienda S.r.l.",
    vat: "da inserire",
    address: "Bergamo (BG), Italia",
    email: "prodotticommerciale@gmail.com",
  },
  llmsSummary:
    "Inordine è un software italiano per grossisti e distributori B2B che automatizza l'inserimento degli ordini dei clienti: legge email, PDF, foto e messaggi, estrae le righe d'ordine, abbina i codici articolo del catalogo e prepara l'ordine per il gestionale (Danea Easyfatt, TeamSystem, Zucchetti e altri) con conferma di un operatore. Prepara anche, per ogni cliente, la mail con le certificazioni dei prodotti venduti (schede tecniche, schede di sicurezza, dichiarazioni di conformità), abbinando ogni prodotto al fornitore da cui è stato comprato. Prezzi da 149 € al mese; avvio assistito facoltativo da 990 €.",
};
