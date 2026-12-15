"use client";
import { useI18n } from "../../lib/i18n";

/** Two pages of the PDF the product prints for this video, each in the language of the page. */
export function DocumentPages() {
  const { locale, t } = useI18n();
  return (
    <div className="document-pages">
      <img
        src={`/landing/pdf-first.${locale}.webp`}
        alt={t("landing.document.first")}
        width={1000}
        height={1415}
        loading="lazy"
        decoding="async"
      />
      <img
        src={`/landing/pdf-map.${locale}.webp`}
        alt={t("landing.document.map")}
        width={1415}
        height={1000}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
