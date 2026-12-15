"use client";
import { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../core/hooks";
import { clearError } from "../../core/slices/authSlice";
import { closeAuthDialog, switchAuthMode } from "../../core/slices/dialogSlice";
import { getOAuthUrl, type OAuthProvider } from "../../lib/api/authApi";
import { looksLikeInvite, readInvite } from "../../lib/auth/invite";
import { VIDEO_PRICE } from "../../lib/credits/video-price";
import { useT } from "../../lib/i18n";
import type { AuthMode } from "../../types/auth";
import { LegalSentence } from "../legal/legal-links";
import { Sheet } from "../ui/sheet";
import { EmailForm, type Draft } from "./email-form";
import { GoogleLogo } from "./google-logo";

const EMPTY: Draft = { email: "", password: "", isShown: false, isRefused: false };

const PROVIDER_NAME: Record<OAuthProvider, string> = { google: "Google", github: "GitHub", discord: "Discord" };

export function AuthSheet({ onClosed }: { onClosed: () => void }) {
  const t = useT();
  const dispatch = useAppDispatch();
  const { isOpen, mode, notice } = useAppSelector((state) => state.dialog);
  const { isLoading, isAuthenticated } = useAppSelector((state) => state.auth);
  const [draft, setDraft] = useState(EMPTY);
  const [leavingTo, setLeavingTo] = useState<OAuthProvider | null>(null);
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const googleRef = useRef<HTMLButtonElement>(null);

  // Signed in, the page behind is still on its way out.
  const isSending = isLoading || isAuthenticated;
  const isBusy = isSending || leavingTo !== null;

  const change = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));

  // The e-mail waits for the next time. The password does not: on a shared computer, someone else could show it.
  useEffect(() => {
    if (isOpen || isLoading) return;
    setDraft(({ email }) => (isAuthenticated ? EMPTY : { ...EMPTY, email }));
    setLeavingTo(null);
    dispatch(clearError());
  }, [isOpen, isLoading, isAuthenticated, dispatch]);

  // The browser's Back may bring this page as it was left.
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => event.persisted && setLeavingTo(null);
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  const switchTo = (next: AuthMode) => {
    if (isBusy) return;
    dispatch(switchAuthMode(next));
    dispatch(clearError());
    change({ isRefused: false });
  };

  const leaveTo = (provider: OAuthProvider) => {
    if (isBusy) return;
    setLeavingTo(provider);
    window.location.href = getOAuthUrl(provider);
  };

  const opening = leavingTo && t("auth.provider.opening").replace("{p}", PROVIDER_NAME[leavingTo]);

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => !open && dispatch(closeAuthDialog())}
      title={t(`auth.title.${mode}`)}
      closeLabel={t("auth.close")}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        // Not a field: that would raise the phone's keyboard over the rest of the form.
        (notice ? noticeRef : googleRef).current?.focus();
      }}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        onClosed();
      }}
    >
      <p className="text-[15px] text-[var(--ink-2)]">
        {t(`auth.switch.${mode}`)}
        <button
          type="button"
          className="quiet-button"
          aria-disabled={isBusy}
          onClick={() => switchTo(mode === "login" ? "signup" : "login")}
        >
          {t(`auth.switch.${mode}.button`)}
        </button>
      </p>

      {notice && (
        <p ref={noticeRef} tabIndex={-1} className="auth-notice">
          {t(`auth.notice.${notice}`)}
        </p>
      )}
      {mode === "signup" && (
        <div className="auth-gives">
          <p>{t("auth.gives").replace("{n}", String(100 / VIDEO_PRICE))}</p>
          {looksLikeInvite(readInvite()) && <p>{t("auth.invitation")}</p>}
        </div>
      )}

      <button
        ref={googleRef}
        type="button"
        className="outline-button auth-google"
        aria-disabled={isBusy}
        onClick={() => leaveTo("google")}
      >
        <GoogleLogo />
        {leavingTo === "google" ? opening : t("auth.provider").replace("{p}", PROVIDER_NAME.google)}
      </button>

      <p className="auth-or">{t("auth.or")}</p>

      <EmailForm
        mode={mode}
        draft={draft}
        onChange={change}
        onSwitch={switchTo}
        isSending={isSending}
        isBusy={isBusy}
      />

      <div role="group" aria-labelledby="auth-others" className="auth-others">
        <span id="auth-others">{t("auth.others")}</span>
        {(["github", "discord"] as const).map((provider) => (
          <button
            key={provider}
            type="button"
            className="quiet-button"
            aria-disabled={isBusy}
            onClick={() => leaveTo(provider)}
          >
            {leavingTo === provider ? opening : PROVIDER_NAME[provider]}
          </button>
        ))}
      </div>

      <LegalSentence text="legal.accept" className="mt-4 text-center text-[13px] leading-relaxed text-[var(--ink-3)]" />

      <p role="status" className="sr-only">
        {isSending ? t(`auth.sending.${mode}`) : opening}
      </p>
    </Sheet>
  );
}
