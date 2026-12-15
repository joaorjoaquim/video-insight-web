// Both languages at once, for Server Components, metadata and cards. A client file that imports this sends English to
// every visitor: there, use `useT()` or `loadWords()`.
import type { Locale, Words } from "./config";
import { en, type TranslationKey } from "./locales/en";
import { ptBr } from "./locales/pt-br";

const words: Record<Locale, Words> = { en, "pt-br": ptBr };

export const translate = (locale: Locale, key: TranslationKey): string => words[locale][key];
