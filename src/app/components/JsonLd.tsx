import { DEFAULT_LOCALE, LOCALE_TAG } from "../../lib/i18n/config";
import { translate } from "../../lib/i18n/translate";

const SITE = {
  name: "SummaryVideos",
  url: "https://summaryvideos.com",
  inLanguage: [LOCALE_TAG["pt-br"], LOCALE_TAG.en],
};

const SCHEMAS = [
  { "@context": "https://schema.org", "@type": "WebSite", ...SITE },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    ...SITE,
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    description: translate(DEFAULT_LOCALE, "meta.jsonld.description"),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "BRL",
      description: translate(DEFAULT_LOCALE, "meta.jsonld.offer"),
    },
  },
];

export function JsonLd() {
  return SCHEMAS.map((schema) => (
    <script
      key={schema["@type"]}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  ));
}
