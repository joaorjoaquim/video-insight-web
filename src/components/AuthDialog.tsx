"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "../core/hooks";
import { closeAuthDialog, openAuthDialog } from "../core/slices/dialogSlice";
import { keepInvite } from "../lib/auth/invite";
import { useT } from "../lib/i18n";
import type { AuthSheet } from "./auth/auth-sheet";
import { focusOpener, loadAuthSheet } from "./auth/open-auth";

/** Mounted once for every page. The form itself is loaded on demand, and the landing page does not pay for it. */
export function AuthDialog() {
  const t = useT();
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const isOpen = useAppSelector((state) => state.dialog.isOpen);
  const { isSessionLoading, isAuthenticated } = useAppSelector((state) => state.auth);
  const [Form, setForm] = useState<typeof AuthSheet | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  // Whoever gets in sees the form until the next page is on screen.
  useEffect(() => {
    keepInvite();
    dispatch(closeAuthDialog());
  }, [pathname, dispatch]);

  // Read from `window`, because useSearchParams would take the landing page out of the static build.
  useEffect(() => {
    if (pathname !== "/" || isSessionLoading || isAuthenticated) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("error") !== "oauth_failed") return;
    url.searchParams.delete("error");
    window.history.replaceState(null, "", url);
    dispatch(openAuthDialog({ mode: "login", notice: "oauthFailed" }));
  }, [pathname, isSessionLoading, isAuthenticated, dispatch]);

  useEffect(() => {
    if (!isOpen || Form) return;
    loadAuthSheet().then(
      (chunk) => {
        setForm(() => chunk.AuthSheet);
        setHasFailed(false);
      },
      () => {
        setHasFailed(true);
        dispatch(closeAuthDialog());
      }
    );
  }, [isOpen, Form, dispatch]);

  if (Form) return <Form onClosed={focusOpener} />;
  if (hasFailed && !isOpen) {
    return (
      <p role="alert" className="page-alert">
        {t("auth.unavailable")}
      </p>
    );
  }
  return null;
}
