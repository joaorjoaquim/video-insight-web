"use client";
import { useT } from "../../lib/i18n";
import type { TranslationKey } from "../../lib/i18n/locales/en";

/** A sentence of the interface inside a Server Component: in Portuguese in the HTML, and it follows the language button. */
export function Text({ k }: { k: TranslationKey }) {
  return useT()(k);
}
