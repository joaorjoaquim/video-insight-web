"use client";
import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { TranslationKey } from "./locales/en";
import { DEFAULT_LOCALE, LOCALE_TAG, translate, type Locale } from "./config";

export type { Locale } from "./config";

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/** Only an explicit choice switches the language; the browser language is not read (D-030). */
export function readSavedLocale(): Locale | null {
  try {
    const saved = localStorage.getItem("locale");
    return saved === "en" || saved === "pt-br" ? saved : null;
  } catch {
    return null;
  }
}

interface I18nProviderProps {
  /** Fixes the language of what is inside, whatever the visitor chose for the rest of the site. */
  locale?: Locale;
  children: React.ReactNode;
}

export function I18nProvider({ locale: fixed, children }: I18nProviderProps) {
  // The server and the first client render both use DEFAULT_LOCALE, so hydration matches; a saved choice is applied
  // after mount, together with the `lang` attribute.
  const [chosen, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const locale = fixed ?? chosen;

  useEffect(() => {
    if (fixed) return;
    const saved = readSavedLocale();
    if (saved && saved !== DEFAULT_LOCALE) {
      setLocaleState(saved);
      document.documentElement.lang = LOCALE_TAG[saved];
    }
  }, [fixed]);

  const setLocale = useCallback((l: Locale) => {
    if (fixed) return;
    setLocaleState(l);
    document.documentElement.lang = LOCALE_TAG[l];
    try {
      localStorage.setItem("locale", l);
    } catch {
      // Storage unavailable: the choice holds for this session only.
    }
  }, [fixed]);

  const t = useCallback((key: TranslationKey): string => translate(locale, key), [locale]);

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

export function useT() {
  return useI18n().t;
}
