// Plain module (no "use client"): Server Components read these values directly; a value imported from a client file
// reaches them as a client reference, not the value.
import type { TranslationKey } from "./locales/en";

export type Locale = "en" | "pt-br";

export type Words = Record<TranslationKey, string>;

/** Language of every visitor without a saved choice, and of all server HTML (D-030). */
export const DEFAULT_LOCALE: Locale = "pt-br";

/** BCP 47 tag for `<html lang>` and for `Intl` / `toLocale*`. */
export const LOCALE_TAG: Record<Locale, string> = { "pt-br": "pt-BR", en: "en" };
