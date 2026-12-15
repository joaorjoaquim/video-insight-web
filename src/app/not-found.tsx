import type { Metadata } from "next";
import { MissingPage } from "../components/layout/missing-page";
import { DEFAULT_LOCALE, translate } from "../lib/i18n/config";

export const metadata: Metadata = {
  title: translate(DEFAULT_LOCALE, "notFound.title"),
};

export default function NotFound() {
  return <MissingPage />;
}
