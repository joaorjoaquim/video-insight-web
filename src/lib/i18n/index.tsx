"use client";
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_LOCALE, LOCALE_TAG, type Locale, type Words } from "./config";
import type { TranslationKey } from "./locales/en";
import { ptBr } from "./locales/pt-br";
import { loadedWords, loadWords } from "./words";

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

/** Without an answer from the network the page stays in the language it is in, and the next press asks again. */
export const preloadLocale = (locale: Locale) => void loadWords(locale).catch(() => {});

// Asked for before React starts, so that the page changes language as early as it can.
if (typeof window !== "undefined" && readSavedLocale() === "en") preloadLocale("en");

interface I18nProviderProps {
  /** Fixes the language of what is inside, whatever the visitor chose for the rest of the site. */
  locale?: Locale;
  /** Its words when it is not the default language: they have to be there for the first render in the browser. */
  words?: Words;
  children: React.ReactNode;
}

export function I18nProvider({ locale: fixed, words: fixedWords, children }: I18nProviderProps) {
  // The server and the first client render both use the default language, so hydration matches; a saved choice is
  // applied after mount, as soon as its words are there.
  const [shown, setShown] = useState<{ locale: Locale; words: Words }>({ locale: DEFAULT_LOCALE, words: ptBr });
  const wanted = useRef<Locale>(DEFAULT_LOCALE);
  const locale = fixed ?? shown.locale;
  const words = fixed ? fixedWords ?? ptBr : shown.words;

  const show = useCallback((next: Locale) => {
    wanted.current = next;
    const apply = (words: Words) => {
      if (wanted.current === next) setShown({ locale: next, words });
    };
    const ready = loadedWords(next);
    if (ready) apply(ready);
    else loadWords(next).then(apply, () => {});
  }, []);

  // In the same paint as the words, so that nothing is ever on screen under the other language's name.
  useLayoutEffect(() => {
    if (!fixed) document.documentElement.lang = LOCALE_TAG[shown.locale];
  }, [fixed, shown.locale]);

  useEffect(() => {
    const saved = readSavedLocale();
    if (!fixed && saved && saved !== DEFAULT_LOCALE) show(saved);
  }, [fixed, show]);

  const setLocale = useCallback((next: Locale) => {
    if (fixed) return;
    show(next);
    try {
      localStorage.setItem("locale", next);
    } catch {
      // Storage unavailable: the choice holds for this session only.
    }
  }, [fixed, show]);

  const value = useMemo(
    () => ({ locale, setLocale, t: (key: TranslationKey) => words[key] ?? key }),
    [locale, setLocale, words]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

export function useT() {
  return useI18n().t;
}
