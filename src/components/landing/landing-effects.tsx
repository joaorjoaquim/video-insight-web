"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "../../core/hooks";
import { usePageTitle } from "../../hooks/use-page-title";
import { useT } from "../../lib/i18n";

/** Takes a signed-in person to their videos, and keeps the tab's title in the language of the page. */
export function LandingEffects() {
  const t = useT();
  const router = useRouter();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  usePageTitle(t("meta.title"), { suffix: false });

  useEffect(() => {
    if (isAuthenticated) router.replace("/dashboard");
  }, [isAuthenticated, router]);

  return null;
}
