import type { Locale } from "../../lib/i18n/config";

export interface LegalSection {
  title: string;
  text: string;
  rows?: Array<[what: string, detail: string]>;
  after?: string;
}

export interface LegalPage {
  title: string;
  description: string;
  sections: LegalSection[];
}

export type LegalText = Record<Locale, LegalPage>;
