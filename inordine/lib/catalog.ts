/** Catalogo d'esempio per la demo: forniture industriali tipiche di un distributore. Codici inventati. */
export type CatalogItem = { code: string; description: string; unit: string };

export const catalog: CatalogItem[] = [
  { code: "NST-4850", description: "Nastro adesivo imballo PP trasparente 48 mm × 66 m", unit: "rotolo" },
  { code: "NST-4851", description: "Nastro adesivo imballo PP avana 48 mm × 66 m", unit: "rotolo" },
  { code: "NST-7550", description: "Nastro adesivo imballo PP trasparente 75 mm × 66 m", unit: "rotolo" },
  { code: "NST-CRT-50", description: "Nastro in carta gommata kraft 50 mm × 50 m", unit: "rotolo" },
  { code: "NST-BIA-19", description: "Nastro biadesivo schiuma acrilica 19 mm × 33 m", unit: "rotolo" },
  { code: "NST-MSK-25", description: "Nastro di mascheratura carta crespata 25 mm × 50 m", unit: "rotolo" },
  { code: "NST-AMR-50", description: "Nastro americano telato grigio 50 mm × 50 m", unit: "rotolo" },
  { code: "NST-SEG-50", description: "Nastro segnaletico pavimento giallo/nero 50 mm × 33 m", unit: "rotolo" },
  { code: "FLM-2350", description: "Film estensibile manuale 23 µ altezza 500 mm, rotolo 2,5 kg (cartone da 6 rotoli)", unit: "cartone" },
  { code: "FLM-1750-M", description: "Film estensibile per macchina 17 µ altezza 500 mm, bobina 16 kg", unit: "bobina" },
  { code: "FLM-NERO-23", description: "Film estensibile nero coprente 23 µ altezza 500 mm", unit: "cartone" },
  { code: "RGG-PET-12", description: "Reggia PET verde 12 mm × 0,6 mm, bobina 2.500 m", unit: "bobina" },
  { code: "RGG-PET-16", description: "Reggia PET verde 16 mm × 0,8 mm, bobina 1.500 m", unit: "bobina" },
  { code: "RGG-PP-12", description: "Reggia polipropilene nera 12 mm × 0,55 mm, bobina 3.000 m", unit: "bobina" },
  { code: "SIG-PET-12", description: "Sigilli metallici per reggia PET 12 mm (conf. 1.000)", unit: "confezione" },
  { code: "SCT-3020", description: "Scatola cartone onda semplice 30×20×20 cm", unit: "pezzo" },
  { code: "SCT-4030", description: "Scatola cartone onda semplice 40×30×30 cm", unit: "pezzo" },
  { code: "SCT-6040", description: "Scatola cartone doppia onda 60×40×40 cm", unit: "pezzo" },
  { code: "SCT-8060", description: "Scatola cartone doppia onda 80×60×60 cm", unit: "pezzo" },
  { code: "PLB-100", description: "Film a bolle d'aria 100 cm × 100 m", unit: "rotolo" },
  { code: "RMP-CHIPS", description: "Riempitivo in chips di polistirolo, sacco 200 litri", unit: "sacco" },
  { code: "RMP-CARTA", description: "Carta da riempimento kraft 70 g, rotolo 50 cm × 250 m", unit: "rotolo" },
  { code: "BST-DOC-A4", description: "Buste portadocumenti adesive A4 \"documenti allegati\" (conf. 1.000)", unit: "confezione" },
  { code: "ANG-CRT-50", description: "Angolari in cartone 50×50 mm lunghezza 1.000 mm", unit: "pezzo" },
  { code: "GNT-NIT-M", description: "Guanti monouso in nitrile senza polvere taglia M (conf. 100)", unit: "confezione" },
  { code: "GNT-NIT-L", description: "Guanti monouso in nitrile senza polvere taglia L (conf. 100)", unit: "confezione" },
  { code: "GNT-NIT-XL", description: "Guanti monouso in nitrile senza polvere taglia XL (conf. 100)", unit: "confezione" },
  { code: "GNT-ANT-9", description: "Guanti antitaglio livello C taglia 9", unit: "paio" },
  { code: "MSC-FFP2", description: "Mascherina filtrante FFP2 senza valvola (conf. 20)", unit: "confezione" },
  { code: "MSC-FFP3-V", description: "Mascherina filtrante FFP3 con valvola (conf. 10)", unit: "confezione" },
  { code: "OCC-POL", description: "Occhiali di protezione in policarbonato lente chiara", unit: "pezzo" },
  { code: "CUF-SNR30", description: "Cuffie antirumore SNR 30 dB", unit: "pezzo" },
  { code: "ADS-MMA-50", description: "Adesivo strutturale metacrilato bicomponente cartuccia 50 ml", unit: "pezzo" },
  { code: "ADS-EPX-50", description: "Adesivo epossidico bicomponente cartuccia 50 ml", unit: "pezzo" },
  { code: "SIL-MS-290", description: "Sigillante MS polimero grigio cartuccia 290 ml", unit: "pezzo" },
  { code: "PUL-IPA-1L", description: "Detergente sgrassante isopropilico 1 litro", unit: "pezzo" },
  { code: "CRT-BNC-A", description: "Cartello \"Uscita di emergenza\" alluminio 30×20 cm", unit: "pezzo" },
  { code: "BNC-LAV-150", description: "Banco da lavoro piano multistrato 150×75 cm con cassettiera", unit: "pezzo" },
];

export const catalogCodes = new Set(catalog.map((c) => c.code));

export function catalogForPrompt(): string {
  return catalog.map((c) => `${c.code} | ${c.description} | ${c.unit}`).join("\n");
}

export const sampleEmail = `Da: Ufficio acquisti <acquisti@officine-demo.it>
Oggetto: ordine sett. 50 - urgente per venerdì

Buongiorno Marco,
come da accordi vi chiedo:

- 120 rotoli del solito nastro trasparente (quello largo 48)
- 2 cartoni di film estensibile manuale, il solito da 23
- 10 scatole di guanti nitrile tg L
- 200 scatole 60x40x40 doppia onda
- 3 bobine di reggia verde da 16
- qualche cartuccia di colla bicomponente per metallo, ne prendiamo 6

Consegna entro venerdì 13 in via dell'Industria 4, magazzino B.
Rif. nostro ordine 2026/1184.

Grazie, Laura`;
