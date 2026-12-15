import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SharedView } from "../../../components/video/shared-view";
import { I18nProvider } from "../../../lib/i18n";
import { LOCALE_TAG } from "../../../lib/i18n/config";
import { en } from "../../../lib/i18n/locales/en";
import { translate } from "../../../lib/i18n/translate";
import { localeOf, readShared } from "../../../lib/shared";
import { cleanTitle } from "../../../lib/utils/clean-title";

export const revalidate = 300;
export const generateStaticParams = () => [];

interface SharedPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: SharedPageProps): Promise<Metadata> {
  const { id } = await params;
  const shared = await readShared(id);
  if (!shared) notFound();

  const locale = localeOf(shared);
  const title = cleanTitle(shared.title) || translate(locale, "video.untitled");
  const description = shared.summary.thesis;
  const url = `/v/${id}`;
  const card = {
    url: `${url}/card.png`,
    width: 1200,
    height: 630,
    type: "image/png",
    alt: translate(locale, "shared.card.alt").replace("{title}", () => title),
  };

  return {
    title,
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "SummaryVideos",
      locale: locale === "en" ? "en_US" : "pt_BR",
      type: "article",
      images: [card],
    },
    twitter: { card: "summary_large_image", title, description, images: [card] },
  };
}

export default async function SharedPage({ params }: SharedPageProps) {
  const { id } = await params;
  const shared = await readShared(id);
  if (!shared) notFound();

  const locale = localeOf(shared);
  return (
    <I18nProvider locale={locale} words={locale === "en" ? en : undefined}>
      <div lang={LOCALE_TAG[locale]} className="shared-page">
        <SharedView id={id} shared={shared} />
      </div>
    </I18nProvider>
  );
}
