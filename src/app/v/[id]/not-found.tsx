import type { Metadata } from "next";
import { ClosedLinkPage } from "../../../components/layout/closed-link-page";
import { DEFAULT_LOCALE, translate } from "../../../lib/i18n/config";

export const metadata: Metadata = {
  title: translate(DEFAULT_LOCALE, "shared.closed.title"),
};

export default function NotFound() {
  return <ClosedLinkPage />;
}
