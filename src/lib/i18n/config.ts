// Plain module (no "use client"): the root layout, JSON-LD and the social card are Server Components and must read
// these values directly; a value imported from a client file reaches them as a client reference, not the value.
import { en, type TranslationKey } from "./locales/en";
import { ptBr } from "./locales/pt-br";

export type Locale = "en" | "pt-br";

/** Language of every visitor without a saved choice, and of all server HTML (D-030). */
export const DEFAULT_LOCALE: Locale = "pt-br";

/** BCP 47 tag for `<html lang>` and for `Intl` / `toLocale*`. */
export const LOCALE_TAG: Record<Locale, string> = { "pt-br": "pt-BR", en: "en" };

export const locales: Record<Locale, typeof en> = { en, "pt-br": ptBr };

export function translate(locale: Locale, key: TranslationKey): string {
  return locales[locale][key] ?? locales.en[key] ?? key;
}
