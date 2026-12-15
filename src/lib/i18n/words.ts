import type { Locale, Words } from "./config";
import { ptBr } from "./locales/pt-br";

const loaded: Partial<Record<Locale, Words>> = { "pt-br": ptBr };

export const loadedWords = (locale: Locale) => loaded[locale];

/** Portuguese comes with the page; English is fetched the first time somebody wants it. */
export async function loadWords(locale: Locale): Promise<Words> {
  return (loaded[locale] ??= (await import("./locales/en")).en);
}
