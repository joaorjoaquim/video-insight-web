import { DEFAULT_LOCALE, LOCALE_TAG, translate } from "../../lib/i18n/config";

export function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SummaryVideos",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    url: "https://summaryvideos.com",
    inLanguage: LOCALE_TAG[DEFAULT_LOCALE],
    description: translate(DEFAULT_LOCALE, "meta.jsonld.description"),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      description: translate(DEFAULT_LOCALE, "meta.jsonld.offer"),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
