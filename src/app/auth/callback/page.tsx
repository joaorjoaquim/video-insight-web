"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import SessionUnreachable from "../../../components/layout/session-unreachable";
import { useAppSelector } from "../../../core/hooks";
import { usePageTitle } from "../../../hooks/use-page-title";
import { confirmSignIn } from "../../../lib/auth/session";
import { useT } from "../../../lib/i18n";

/**
 * Where a provider's sign-in lands. The API has already set the session cookie, and the check that runs on every page
 * reads it. Nothing in the address says who the person is.
 */
export default function AuthCallbackPage() {
  const t = useT();
  const router = useRouter();
  const { user, isSessionLoading, isSessionUnreachable } = useAppSelector((state) => state.auth);
  usePageTitle(t("title.signingIn"));

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (error) return router.replace(`/?error=${error === "email_unverified" ? error : "oauth_failed"}`);
    if (isSessionLoading || isSessionUnreachable) return;
    if (!user) return router.replace("/?error=oauth_failed");
    confirmSignIn(user.id);
    router.replace("/dashboard");
  }, [user, isSessionLoading, isSessionUnreachable, router]);

  if (isSessionUnreachable) return <SessionUnreachable />;

  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--briefing-bg)]">
      <div className="bars-loader"><i /><i /><i /><i /></div>
      <h1 role="status" className="text-[17px] text-[var(--ink-2)]">{t("title.signingIn")}</h1>
    </main>
  );
}
