/** Configurazione della home nello stile "grande e netto" (Bending Spoons come riferimento di principio).
 *  Solo fatti veri: le immagini sono schermate dell'app con dati d'esempio, i numeri vengono da site.ts. */
export type BsImage = { src: string; alt: string; w: number; h: number; pos?: string; mobile?: boolean };

export type BsCard = {
  /** Etichetta piccola sopra il titolo (per esempio "Revisione"). */
  kicker: string;
  title: string;
  text: string;
  /** Due o tre fatti brevi sul prodotto, mostrati come righe con valore grande. */
  facts: { value: string; label: string }[];
  img: BsImage;
  link?: { href: string; label: string };
};

export type BsConfig = {
  /** Parole del titolo da mettere in corsivo (serif), come accento. */
  heroEm: string[];
  /** Schermate che scorrono nel muro dell'hero. */
  wall: BsImage[];
  /** Tre paragrafi brevi dopo l'hero. */
  intro: string[];
  cards: BsCard[];
  /** Firma del footer: testo normale + parola in corsivo. */
  sign: { plain: string; em: string };
};
