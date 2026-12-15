"use client";
import Link from "next/link";
import { useAppSelector } from "../../core/hooks";
import { usePageTitle } from "../../hooks/use-page-title";
import { useT } from "../../lib/i18n";
import { MessagePage } from "./message-page";

/** The 404. Until the session is known it points to "/", which forwards whoever is signed in. */
export function MissingPage() {
  const t = useT();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  usePageTitle(t("notFound.title"));

  return (
    <MessagePage title={t("notFound.title")} text={t("notFound.text")}>
      <Link href={isAuthenticated ? "/dashboard" : "/"} className="outline-button mt-6 inline-flex items-center">
        {t(isAuthenticated ? "notFound.videos" : "common.home")}
      </Link>
    </MessagePage>
  );
}
