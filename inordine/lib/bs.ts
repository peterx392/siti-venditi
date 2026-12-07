import type { BsConfig } from "@/components/bs/types";

const shot = (src: string, alt: string, pos?: string) => ({ src: `/foto/${src}.webp`, alt, w: 1600, h: 1000, pos });

export const bs: BsConfig = {
  heroEm: ["ricopiare", "Confermali"],
  wall: [
    shot("revisione", "Revisione di un ordine in Inordine: righe abbinate ai codici e testo originale evidenziato"),
    shot("nuovo", "Nuovo ordine in Inordine: testo dell'email incollato pronto da leggere"),
    shot("panoramica", "Panoramica di Inordine con gli ordini del mese"),
    shot("catalogo", "Catalogo articoli caricato in Inordine"),
    shot("ordini", "Elenco degli ordini confermati in Inordine"),
  ],
  intro: [
    "Ogni cliente ordina a modo suo: un'email scritta di fretta, il PDF del suo gestionale, la foto di un foglio, un messaggio inoltrato.",
    "Inordine legge l'ordine, trova i codici giusti nel tuo catalogo e ricorda come ogni cliente chiama i tuoi articoli.",
    "Una persona controlla e conferma. Poi l'ordine è un file pronto per il tuo gestionale, senza ricopiare nulla.",
  ],
  cards: [
    {
      kicker: "Lettura",
      title: "Email, PDF e foto: un ordine solo",
      text: "Incolli il testo o carichi il file. Inordine riconosce righe, quantità, unità, riferimento e consegna.",
      facts: [
        { value: "4", label: "formati: email, PDF, foto, messaggi inoltrati" },
        { value: "300", label: "ordini letti al mese nel piano Start" },
      ],
      img: shot("nuovo", "Schermata di Inordine: un'email d'ordine incollata nel campo di lettura", "left top"),
      link: { href: "/demo", label: "Prova con un tuo ordine" },
    },
    {
      kicker: "Revisione",
      title: "Controlli riga per riga, senza cercare",
      text: "Le righe in dubbio sono evidenziate, la frase del cliente si accende nel testo originale e un clic porta alla prossima da controllare.",
      facts: [
        { value: "1", label: "persona conferma ogni ordine prima del gestionale" },
        { value: "0", label: "ordini esportati senza conferma" },
      ],
      img: shot("revisione", "Schermata di Inordine: revisione di un ordine con il conteggio delle righe a posto", "center top"),
      link: { href: "/guide/automatizzare-inserimento-ordini-email-gestionale", label: "Come funziona la revisione" },
    },
    {
      kicker: "Memoria",
      title: "Il solito nastro diventa il codice giusto",
      text: "Ogni correzione viene ricordata per quel cliente: la volta dopo la riga arriva già abbinata.",
      facts: [
        { value: "5.000", label: "articoli a catalogo nel piano Start" },
        { value: "CSV", label: "per importare il listino dal gestionale" },
      ],
      img: shot("catalogo", "Schermata di Inordine: il catalogo articoli con codici e descrizioni", "left top"),
    },
    {
      kicker: "Export",
      title: "Pronto per il tuo gestionale",
      text: "XML per Danea Easyfatt e CSV per ogni gestionale che importa da file. Collegamenti diretti solo nel piano Su misura, dopo una verifica.",
      facts: [
        { value: "XML", label: "per Danea Easyfatt" },
        { value: "CSV", label: "per TeamSystem, Zucchetti e gli altri" },
      ],
      img: shot("panoramica", "Schermata di Inordine: panoramica con gli ordini confermati pronti da esportare", "left top"),
      link: { href: "/guide/danea-easyfatt-importare-ordini", label: "Ordini in Easyfatt" },
    },
  ],
  sign: { plain: "Niente da ricopiare.", em: "Davvero." },
};
