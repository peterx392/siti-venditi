import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { themeColor } from "@/lib/brand";
import { fontClasses } from "@/lib/fonts";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/url";
import "./globals.css";
import "./theme.css";
import "./app.css";
import "./certificati.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name} · ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.metaDescription,
  keywords: site.keywords,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    title: `${site.name} · ${site.tagline}`,
    description: site.metaDescription,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.metaDescription },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  formatDetection: { telephone: false },
  // Verifica di Google Search Console e Bing Webmaster Tools con il meta tag: su un sottodominio vercel.app la verifica DNS non è possibile.
  // Basta impostare le variabili su Vercel e ripubblicare; senza variabili non viene scritto nulla.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export const viewport: Viewport = { themeColor, width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it" className={fontClasses} suppressHydrationWarning>
      <head>
        {/* Le animazioni di ingresso partono solo se il JS è attivo: senza JS il contenuto resta visibile. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {children}
        {/* Conteggio visite cookieless: attivo solo sul deploy Vercel (in locale lo script non esiste). */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
