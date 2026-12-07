import type { BsConfig } from "@/components/bs/types";

const shot = (src: string, alt: string, pos?: string) => ({ src: `/foto/${src}.webp`, alt, w: 1600, h: 1000, pos });

export const bs: BsConfig = {
  heroEm: ["chiedono", "il tuo nome"],
  wall: [
    shot("panoramica", "Panoramica di Citato per un'attività d'esempio: punteggio di visibilità nelle AI"),
    shot("azioni", "Piano d'azione di Citato con le cose da fare per comparire di più"),
    shot("domande", "Domande dei clienti monitorate da Citato"),
    shot("controllo", "Report di un controllo di Citato, domanda per domanda"),
  ],
  intro: [
    "Sempre più clienti chiedono a ChatGPT, Claude, Gemini o Perplexity dove andare, cosa comprare, a chi rivolgersi.",
    "Citato fa agli assistenti AI le domande dei tuoi clienti, ogni mese, e ti dice se ti nominano, chi c'è al posto tuo e da quali fonti pescano.",
    "Poi ti dà le azioni concrete, in italiano. Non promettiamo posizioni: misuriamo e ti diciamo cosa fare.",
  ],
  cards: [
    {
      kicker: "Domande",
      title: "Le domande vere dei tuoi clienti",
      text: "Partiamo dal tuo settore e dalla tua città: le domande sono pronte e le puoi cambiare quando vuoi.",
      facts: [
        { value: "15", label: "domande monitorate nel piano Locale" },
        { value: "1", label: "controllo automatico ogni mese" },
      ],
      img: shot("domande", "Schermata di Citato: le domande dei clienti da controllare, per un'attività d'esempio", "left top"),
      link: { href: "/demo", label: "Fai l'audit gratuito" },
    },
    {
      kicker: "Punteggio",
      title: "Quanto ti nominano, in un numero",
      text: "Presenza nelle risposte, posizione negli elenchi, sito citato come fonte e tono: un punteggio con il dettaglio di come è fatto.",
      facts: [
        { value: "4", label: "voci nel punteggio, ognuna con il suo peso" },
        { value: "100", label: "domande monitorate nel piano B2B Pro" },
      ],
      img: shot("panoramica", "Schermata di Citato: punteggio di visibilità di un'attività d'esempio", "left top"),
    },
    {
      kicker: "Azioni",
      title: "Cosa fare lunedì mattina",
      text: "Ogni controllo aggiunge azioni concrete: testi per il sito, fonti dove farsi trovare, recensioni da chiedere. Le spunti quando sono fatte.",
      facts: [
        { value: "0", label: "recensioni false o trucchi: solo azioni legittime" },
        { value: "IT", label: "in italiano, per il mercato italiano" },
      ],
      img: shot("azioni", "Schermata di Citato: piano d'azione con un'azione ad alto impatto", "left top"),
      link: { href: "/guide/comparire-risposte-chatgpt-claude-guida-geo", label: "Come comparire nelle AI" },
    },
  ],
  sign: { plain: "Quando chiedono all'AI.", em: "Il tuo nome." },
};
