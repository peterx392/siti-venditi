/** Configurazione della home nello stile di bendingspoons.com (principi di layout, tipografia e movimento;
 *  testi, immagini e marchi sono nostri). Solo fatti veri: le immagini sono schermate dell'app con dati
 *  d'esempio, i numeri vengono da site.ts. */
export type BsImage = { src: string; alt: string; w: number; h: number; pos?: string; mobile?: boolean };

/** Una scheda del carosello curvo dell'hero: colore pieno con una parola grande, oppure una schermata. */
export type BsReelCard =
  | { kind: "word"; bg: string; fg: string; word: string; note?: string; icon?: string }
  | { kind: "shot"; bg: string; img: BsImage };

export type BsCard = {
  /** Nome della funzione, scritto grande in alto a sinistra come il logo di un prodotto. */
  kicker: string;
  title: string;
  text: string;
  /** Due o tre fatti brevi sul prodotto, mostrati come elenco puntato sotto il titolo. */
  facts: { value: string; label: string }[];
  img: BsImage;
  link?: { href: string; label: string };
  /** Colore pastello della scheda (testo sempre nero). */
  color: string;
};

export type BsStat = {
  /** La parte in cifre, scritta in corsivo serif colorato (per esempio "330"). */
  num: string;
  /** La parola che segue, in bianco (per esempio "ore"). */
  word: string;
  /** Una riga sotto, breve. */
  label: string;
};

export type BsConfig = {
  /** Parole del titolo da mettere in corsivo (serif, colore d'accento). */
  heroEm: string[];
  /** Schede del carosello curvo dell'hero (da 10 a 14). */
  reel: BsReelCard[];
  /** Schermate usate come riserva (immagine Open Graph, carosello senza 3D). */
  wall: BsImage[];
  /** Tre numeri giganti. */
  stats: BsStat[];
  /** Tre paragrafi grandi che si accendono mentre scorri. Le parti tra *asterischi* vanno nel colore d'accento. */
  intro: string[];
  cards: BsCard[];
  /** Firma del footer: testo normale + parola in corsivo. */
  sign: { plain: string; em: string };
};
