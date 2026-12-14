import { LOCALE_TAG, type Locale } from "../i18n/config";

/** "24 de nov. de 2026" / "Nov 24, 2026", in the app's language, not the operating system's. */
export function formatSubmissionDate(isoDateString: string, locale: Locale): string {
  if (!isoDateString) return "";
  const date = new Date(isoDateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(LOCALE_TAG[locale], { month: "short", day: "numeric", year: "numeric" });
}
