"use client";
import { usePageTitle } from "../../hooks/use-page-title";
import { useT } from "../../lib/i18n";
import { MessagePage } from "./message-page";

/** One page for a link that was closed and for one that never existed: telling them apart would say which ids are real. */
export function ClosedLinkPage() {
  const t = useT();
  usePageTitle(t("shared.closed.title"));

  return (
    <MessagePage title={t("shared.closed.title")} text={t("shared.closed.text")}>
      <a href="/" className="outline-button mt-6 inline-flex items-center">
        {t("common.home")}
      </a>
    </MessagePage>
  );
}
