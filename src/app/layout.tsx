import type { Metadata } from "next";
import { Instrument_Serif, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { GlobalProvider } from "../core/providers/GlobalProvider";
import { AuthDialog } from '../components/AuthDialog';
import { I18nProvider } from "../lib/i18n";
import { ViewTransitions } from "next-view-transitions";
import { JsonLd } from "./components/JsonLd";
import { SkipLink } from "../components/ui/skip-link";
import { DEFAULT_LOCALE, LOCALE_TAG, translate } from "../lib/i18n/config";
import { THEME_SCRIPT } from "../lib/theme";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display-br",
});

const ibmPlexSans = IBM_Plex_Sans({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-sans-br",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono-br",
});

export const metadata: Metadata = {
  title: {
    default: translate(DEFAULT_LOCALE, "meta.title"),
    template: "%s | SummaryVideos",
  },
  description: translate(DEFAULT_LOCALE, "meta.description"),
  keywords: [
    "resumo de vídeo do youtube",
    "resumir vídeo com ia",
    "transcrição de vídeo",
    "resumo de videoaula",
    "mapa mental de vídeo",
    "pontos-chave de vídeo",
  ],
  authors: [{ name: "SummaryVideos" }],
  creator: "SummaryVideos",
  metadataBase: new URL("https://summaryvideos.com"),
  alternates: { canonical: "/" },
  // No `images` here: an explicit key would override the generated card (src/app/opengraph-image.tsx).
  openGraph: {
    title: translate(DEFAULT_LOCALE, "meta.og.title"),
    description: translate(DEFAULT_LOCALE, "meta.og.description"),
    url: "https://summaryvideos.com",
    siteName: "SummaryVideos",
    locale: "pt_BR",
    alternateLocale: ["en_US"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: translate(DEFAULT_LOCALE, "meta.title"),
    description: translate(DEFAULT_LOCALE, "meta.twitter.description"),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  verification: {},
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ViewTransitions>
      {/* The script below sets the class before React sees the element. */}
      <html lang={LOCALE_TAG[DEFAULT_LOCALE]} data-scroll-behavior="smooth" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        </head>
        <body className={`${instrumentSerif.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}>
          <I18nProvider>
            <SkipLink />
            <GlobalProvider>
              {children}
              <AuthDialog />
            </GlobalProvider>
          </I18nProvider>
          <JsonLd />
        </body>
      </html>
    </ViewTransitions>
  );
}
