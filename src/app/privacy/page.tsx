import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalView } from "../../components/legal/legal-view";
import { isLegalReady, LEGAL_DATE } from "../../content/legal/controller";
import { privacy } from "../../content/legal/privacy";
import { DEFAULT_LOCALE } from "../../lib/i18n/config";

const { title, description } = privacy[DEFAULT_LOCALE];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title, description, url: "/privacy" },
};

export default function PrivacyPage() {
  if (!isLegalReady) notFound();
  return <LegalView text={privacy} date={LEGAL_DATE} />;
}
