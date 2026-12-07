import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/archivo/wdth.css";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";

/**
 * Tre voci con ruoli rigidi (contratto §3):
 * Archivo stretto = voce da listino per i titoli · Geist = voce "persona" per il testo · Geist Mono = voce "documento" per codici e quantità.
 */
export const fontClasses = `${GeistSans.variable} ${GeistMono.variable}`;
