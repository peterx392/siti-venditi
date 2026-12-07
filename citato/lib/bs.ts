import type { BsConfig } from "@/components/bs/types";

const shot = (src: string, alt: string, pos?: string) => ({ src: `/foto/${src}.webp`, alt, w: 1600, h: 1000, pos });
const phone = (src: string, alt: string) => ({ src: `/foto/${src}.webp`, alt, w: 780, h: 1688, mobile: true });
const word = (bg: string, w: string, icon?: string, note?: string, fg = "#000") => ({ kind: "word" as const, bg, fg, word: w, icon, note });
const card = (bg: string, img: ReturnType<typeof shot> | ReturnType<typeof phone>) => ({ kind: "shot" as const, bg, img });

export const bs: BsConfig = {
  heroEm: ["chiedono", "il tuo nome"],
  reel: [
    word("#D3EFAB", "ChatGPT", "Bot", "una delle AI che controlliamo"),
    card("#BFD8FF", shot("panoramica", "")),
    word("#FFB38A", "Claude", "Sparkles", "con la ricerca web attiva"),
    card("#E3DBFF", phone("panoramica-m", "")),
    word("#72E5FF", "Gemini", "Globe", "risposte diverse, fonti diverse"),
    card("#FFD43B", shot("domande", "")),
    word("#141415", "Perplexity", "Search", "ogni AI misurata a parte", "#ffe17a"),
    card("#FFC9EE", shot("azioni", "")),
    word("#DDE29A", "Fonti", "Link", "chi citano le AI"),
    card("#FFD4D8", shot("controllo", "")),
    word("#5A6BF0", "Recensioni", "Star", "messaggi pronti da mandare", "#fff"),
    word("#ffe17a", "Punteggio", "Gauge", "da 0 a 100"),
  ],
  stats: [
    { num: "43", word: "%", label: "delle ricerche Google con risposta AI finisce senza clic (Semrush)" },
    { num: "82-84", word: "%", label: "delle citazioni delle AI arriva da fonti esterne al brand (Muck Rack)" },
    { num: "40-60", word: "%", label: "di variazione mensile delle citazioni (Profound): va misurata ogni mese" },
  ],
  wall: [
    shot("panoramica", "Panoramica di Citato per un'attività d'esempio: punteggio di visibilità nelle AI"),
    shot("azioni", "Piano d'azione di Citato con le cose da fare per comparire di più"),
    shot("domande", "Domande dei clienti monitorate da Citato"),
    shot("controllo", "Report di un controllo di Citato, domanda per domanda"),
  ],
  intro: [
    "Sempre più clienti chiedono a *ChatGPT, Claude, Gemini o Perplexity* dove andare, cosa comprare, a chi rivolgersi.",
    "Citato fa agli assistenti AI le domande dei tuoi clienti, ogni mese, e ti dice se ti nominano, *chi c'è al posto tuo* e da quali fonti pescano.",
    "Poi ti dà *le azioni concrete, in italiano*. Non promettiamo posizioni: misuriamo e ti diciamo cosa fare.",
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
      color: "#BFD8FF",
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
      color: "#FFD43B",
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
      color: "#FFC9EE",
      link: { href: "/guide/comparire-risposte-chatgpt-claude-guida-geo", label: "Come comparire nelle AI" },
    },
    {
      kicker: "Concorrenti",
      title: "Chi c'è al posto tuo, e perché",
      text: "Per ogni domanda vedi quali concorrenti nominano gli assistenti e da quali fonti pescano: è lì che devi farti trovare.",
      facts: [
        { value: "4", label: "assistenti: Claude, ChatGPT, Gemini e Perplexity" },
        { value: "Tutti", label: "i piani includono concorrenti e fonti citate" },
      ],
      img: shot("controllo", "Schermata di Citato: report di un controllo, domanda per domanda, con i concorrenti citati", "left top"),
      color: "#DDE29A",
    },
  ],
  sign: { plain: "Quando chiedono all'AI.", em: "Il tuo nome." },
};
