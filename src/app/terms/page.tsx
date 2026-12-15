import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalView } from "../../components/legal/legal-view";
import { isLegalReady, LEGAL_DATE } from "../../content/legal/controller";
import { terms } from "../../content/legal/terms";
import { DEFAULT_LOCALE } from "../../lib/i18n/config";

const { title, description } = terms[DEFAULT_LOCALE];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terms" },
  openGraph: { title, description, url: "/terms" },
};

export default function TermsPage() {
  if (!isLegalReady) notFound();
  return <LegalView text={terms} date={LEGAL_DATE} />;
}
