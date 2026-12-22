"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "../../core/hooks";
import { usePageTitle } from "../../hooks/use-page-title";
import { safeNext, takeNext } from "../../lib/auth/next-path";
import { useT } from "../../lib/i18n";

/**
 * Takes a signed-in person to the page they asked for, or to their videos, and keeps the tab's title in the language
 * of the page.
 */
export function LandingEffects() {
  const t = useT();
  const router = useRouter();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const hasLeft = useRef(false);
  usePageTitle(t("meta.title"), { suffix: false });

  useEffect(() => {
    if (!isAuthenticated || hasLeft.current) return;
    hasLeft.current = true;
    // The address first: somebody already signed in who opens a link with `next` never saw the sign-in sheet.
    const fromAddress = safeNext(new URLSearchParams(window.location.search).get("next"));
    const kept = takeNext();
    router.replace(fromAddress ?? kept ?? "/dashboard");
  }, [isAuthenticated, router]);

  return null;
}
