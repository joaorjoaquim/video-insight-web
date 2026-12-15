import { LOCALE_TAG, type Locale } from "../i18n/config";

/**
 * When balances go back up: the API's job runs on Sunday at 00:00 UTC, which is still Saturday evening in Brazil.
 * Written for the place the person is in: "no sábado, 19 de dezembro" / "on Saturday, December 19".
 */
export function nextRestore(locale: Locale, now = new Date()): string {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 7 - now.getUTCDay()));
  const day = next.toLocaleDateString(LOCALE_TAG[locale], { weekday: "long", day: "numeric", month: "long" });
  if (locale === "en") return `on ${day}`;
  return `${/^(sábado|domingo)/.test(day) ? "no" : "na"} ${day}`;
}
