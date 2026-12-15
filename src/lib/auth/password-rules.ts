import type { TranslationKey } from "../i18n/locales/en";

const RULES: Array<[pattern: RegExp, name: TranslationKey]> = [
  [/.{8}/u, "auth.missing.length"],
  [/\p{Lu}/u, "auth.missing.upper"],
  [/\p{Ll}/u, "auth.missing.lower"],
  [/\p{N}/u, "auth.missing.number"],
  [/[^\p{L}\p{N}]/u, "auth.missing.symbol"],
];

/** What a new password still lacks, by name. */
export const missingRules = (password: string): TranslationKey[] =>
  RULES.filter(([pattern]) => !pattern.test(password)).map(([, name]) => name);
