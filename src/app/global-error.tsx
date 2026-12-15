"use client";
import { useEffect, useLayoutEffect, useState } from "react";
import "./globals.css";
import { BrokenPage } from "../components/layout/broken-page";
import { readSavedLocale } from "../lib/i18n";
import { DEFAULT_LOCALE, LOCALE_TAG } from "../lib/i18n/config";
import type { TranslationKey } from "../lib/i18n/locales/en";
import { ptBr } from "../lib/i18n/locales/pt-br";
import { loadWords } from "../lib/i18n/words";
import { THEME_SCRIPT } from "../lib/theme";
import { FONT_VARIABLES } from "./fonts";

/** Replaces the root layout when it breaks, so it brings its own <html> and uses no provider. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const [{ locale, words }, setLanguage] = useState({ locale: DEFAULT_LOCALE, words: ptBr });
  const t = (key: TranslationKey) => words[key];
  const title = `${t("error.title")} | SummaryVideos`;

  useLayoutEffect(() => {
    const saved = readSavedLocale();
    if (saved && saved !== DEFAULT_LOCALE) loadWords(saved).then((words) => setLanguage({ locale: saved, words }), () => {});
  }, []);

  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <html lang={LOCALE_TAG[locale]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={FONT_VARIABLES}>
        <BrokenPage t={t} digest={error.digest} onRetry={() => window.location.reload()} />
      </body>
    </html>
  );
}
