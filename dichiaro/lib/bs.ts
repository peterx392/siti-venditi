import type { BsConfig } from "@/components/bs/types";

const shot = (src: string, alt: string, pos?: string) => ({ src: `/foto/${src}.webp`, alt, w: 1600, h: 1000, pos });
const phone = (src: string, alt: string) => ({ src: `/foto/${src}.webp`, alt, w: 780, h: 1688, mobile: true });
const word = (bg: string, w: string, icon?: string, note?: string, fg = "#000") => ({ kind: "word" as const, bg, fg, word: w, icon, note });
const card = (bg: string, img: ReturnType<typeof shot> | ReturnType<typeof phone>) => ({ kind: "shot" as const, bg, img });

export const bs: BsConfig = {
  heroEm: ["imballaggio", "in ordine"],
  reel: [
    word("#FFB38A", "Schede", "FileText", "tecniche dei fornitori"),
    card("#E3DBFF", shot("fascicolo", "")),
    word("#141415", "PPWR", "Scale", "Regolamento (UE) 2025/40", "#ffc8a6"),
    card("#DDE29A", phone("fascicolo-m", "")),
    word("#BFD8FF", "Fornitori", "Truck", "richieste già scritte"),
    card("#FFD43B", shot("analizza", "")),
    word("#D3EFAB", "Checklist", "ListChecks", "cosa c'è, cosa manca"),
    card("#FFC9EE", shot("articoli", "")),
    word("#5A6BF0", "QR", "QrCode", "un link per i clienti", "#fff"),
    card("#72E5FF", shot("panoramica", "")),
    word("#FFD4D8", "Conformità", "FileCheck2", "dichiarazioni dei fornitori"),
    card("#ffc8a6", shot("fornitori", "")),
  ],
  stats: [
    { num: "1", word: "fascicolo", label: "per ogni tipo di imballaggio, con tutti i componenti" },
    { num: "10", word: "anni", label: "di conservazione per i riutilizzabili, 5 per i monouso" },
    { num: "12", word: "agosto", label: "2026: da qui si applica il Regolamento (UE) 2025/40" },
  ],
  wall: [
    shot("fascicolo", "Fascicolo PPWR di un articolo in Dichiaro: checklist dei documenti e ruolo nella filiera"),
    shot("panoramica", "Panoramica di Dichiaro con i primi passi e lo stato dell'archivio"),
    shot("analizza", "Analisi di una scheda tecnica in Dichiaro"),
    shot("articoli", "Elenco degli articoli di imballaggio in Dichiaro"),
    shot("fornitori", "Fornitori e richieste di documenti in Dichiaro"),
  ],
  intro: [
    "Dal 12 agosto 2026 il Regolamento (UE) 2025/40 chiede documenti *per ogni tipo di imballaggio*, da conservare per anni.",
    "Dichiaro legge le schede tecniche e le dichiarazioni dei fornitori, *le collega ai tuoi codici articolo* e ti mostra cosa manca.",
    "Le richieste ai fornitori sono già scritte e i tuoi clienti *scaricano tutto da un link*. Dichiaro non certifica la conformità: ti aiuta a tenere in ordine i documenti.",
  ],
  cards: [
    {
      kicker: "Analisi",
      title: "Una scheda tecnica, un fascicolo",
      text: "Carichi la scheda o la dichiarazione del fornitore: Dichiaro estrae materiali, componenti, contatto con alimenti e fornitore.",
      facts: [
        { value: "150", label: "schede analizzate al mese nel piano Distributore" },
        { value: "300", label: "articoli nel piano Distributore" },
      ],
      img: shot("analizza", "Schermata di Dichiaro: caricamento di una scheda tecnica da analizzare", "left top"),
      color: "#FFB38A",
      link: { href: "/demo", label: "Analizza una scheda" },
    },
    {
      kicker: "Checklist",
      title: "Cosa c'è, cosa manca, chi deve rispondere",
      text: "Per ogni articolo la checklist PPWR con i riferimenti agli articoli del Regolamento, e la domanda sul marchio in cima quando il ruolo non è chiaro.",
      facts: [
        { value: "5 o 10", label: "anni di conservazione: monouso o riutilizzabili" },
        { value: "1", label: "fascicolo per ogni articolo che vendi" },
      ],
      img: shot("fascicolo", "Schermata di Dichiaro: checklist PPWR di una scatola in cartone con le voci da chiedere", "left top"),
      color: "#E3DBFF",
      link: { href: "/guide/ppwr-obblighi-distributori-imballaggi", label: "Gli obblighi dei distributori" },
    },
    {
      kicker: "Fornitori",
      title: "Le richieste partono già scritte",
      text: "Un clic e Dichiaro prepara una email per ogni fornitore con tutti i documenti che mancano, e tiene traccia di chi ha risposto e di chi va sollecitato.",
      facts: [
        { value: "1 clic", label: "per aprire la richiesta nella tua email" },
        { value: "0", label: "fogli Excel da aggiornare a mano" },
      ],
      img: shot("fornitori", "Schermata di Dichiaro: fornitori e richieste di documenti", "left top"),
      color: "#DDE29A",
    },
    {
      kicker: "Clienti",
      title: "Un link per ogni cliente",
      text: "Nel piano Distributore Pro scegli gli imballaggi che vendi a un cliente: un solo link in sola lettura con lo stato di tutti, sempre aggiornato.",
      facts: [
        { value: "2.000", label: "articoli nel piano Distributore Pro" },
        { value: "600", label: "schede analizzate al mese" },
      ],
      img: shot("articoli", "Schermata di Dichiaro: elenco degli articoli con lo stato del fascicolo", "left top"),
      color: "#FFD43B",
      link: { href: "/guide/fabbricante-ppwr-chi-marchia-imballaggio", label: "Chi marchia è fabbricante" },
    },
  ],
  sign: { plain: "Ogni imballaggio.", em: "In ordine." },
};
