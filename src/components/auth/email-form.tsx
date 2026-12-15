"use client";
import { useEffect, useRef, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "../../core/hooks";
import { clearError, fetchProfile, loginUser, signupUser } from "../../core/slices/authSlice";
import { useKeyboardInset } from "../../hooks/use-keyboard-inset";
import { forgetInvite, readInvite } from "../../lib/auth/invite";
import { missingRules } from "../../lib/auth/password-rules";
import { useI18n, useT } from "../../lib/i18n";
import { LOCALE_TAG } from "../../lib/i18n/config";
import type { AuthError, AuthMode } from "../../types/auth";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The errors of the API that belong to a field. The others have no field to blame and sit above the button. */
const FIELD_OF: Partial<Record<AuthError["code"], "email" | "password">> = {
  email: "email",
  taken: "email",
  password: "password",
  credentials: "password",
};

export interface Draft {
  email: string;
  password: string;
  isShown: boolean;
  /** The last send was stopped here. From then on each field answers as the person types. */
  isRefused: boolean;
}

interface EmailFormProps {
  mode: AuthMode;
  draft: Draft;
  onChange: (patch: Partial<Draft>) => void;
  onSwitch: (mode: AuthMode) => void;
  isSending: boolean;
  isBusy: boolean;
}

export function EmailForm({ mode, draft, onChange, onSwitch, isSending, isBusy }: EmailFormProps) {
  const t = useT();
  const { locale } = useI18n();
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) => state.auth.error);
  const { email, password, isShown, isRefused } = draft;

  const formRef = useRef<HTMLFormElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLParagraphElement>(null);
  useKeyboardInset(formRef);

  const emailProblem = () => {
    if (!email.trim()) return t("auth.error.email.empty");
    return EMAIL.test(email.trim()) ? null : t("auth.error.email");
  };

  const passwordProblem = () => {
    if (!password) return t(`auth.error.password.empty.${mode}`);
    const missing = mode === "signup" ? missingRules(password) : [];
    if (!missing.length) return null;
    const list = new Intl.ListFormat(LOCALE_TAG[locale]).format(missing.map((name) => t(name)));
    return t("auth.error.password.missing").replace("{list}", list);
  };

  const answer = ({ code, wait }: AuthError) => {
    if (code === "server") return t(`auth.error.server.${mode}`);
    if (code !== "limited") return t(`auth.error.${code}`);
    if (!wait) return t("auth.error.limited");
    const time = new Intl.NumberFormat(LOCALE_TAG[locale], { style: "unit", unit: wait.unit, unitDisplay: "long" });
    return t("auth.error.limited.wait").replace("{wait}", time.format(wait.amount));
  };

  const blamed = error && FIELD_OF[error.code];
  const emailError = (isRefused && emailProblem()) || (blamed === "email" && answer(error!));
  const passwordError = (isRefused && passwordProblem()) || (blamed === "password" && answer(error!));

  useEffect(() => {
    if (blamed) (blamed === "email" ? emailRef : passwordRef).current?.focus();
    else alertRef.current?.scrollIntoView({ block: "nearest" });
  }, [error, blamed]);

  const passwordNotes = [mode === "signup" && "auth-password-rules", passwordError && "auth-password-error"];

  const type = (patch: Partial<Draft>) => {
    onChange(patch);
    if (error) dispatch(clearError());
  };

  // A field that changes its type sends the caret to the start, once the browser has drawn it.
  const setShown = (next: boolean) => {
    const input = passwordRef.current!;
    const { selectionStart, selectionEnd } = input;
    onChange({ isShown: next });
    requestAnimationFrame(() => input.setSelectionRange(selectionStart, selectionEnd));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isBusy) return;
    const isEmailWrong = emailProblem() !== null;
    if (isEmailWrong || passwordProblem()) {
      onChange({ isRefused: true });
      return (isEmailWrong ? emailRef : passwordRef).current?.focus();
    }

    // Hidden again before it goes, or password managers do not offer to save it.
    setShown(false);
    onChange({ isRefused: false });
    const credentials = { email: email.trim(), password };
    if (mode === "login") return dispatch(loginUser(credentials));

    const invite = readInvite();
    const sent = await dispatch(signupUser({ ...credentials, referralCode: invite ?? undefined }));
    if (!invite || !signupUser.fulfilled.match(sent)) return;
    forgetInvite();
    // The answer to a sign-up carries the balance from before the bonus.
    dispatch(fetchProfile());
  };

  const signInInstead = () => {
    onSwitch("login");
    passwordRef.current?.focus();
  };

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit}>
      <label htmlFor="auth-email" className="field-label">
        {t("auth.email")}
      </label>
      <input
        ref={emailRef}
        id="auth-email"
        name="email"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(event) => type({ email: event.target.value })}
        aria-invalid={!!emailError}
        aria-describedby={emailError ? "auth-email-error" : undefined}
        className="field"
      />
      {emailError && (
        <p id="auth-email-error" role="alert" className="field-error">
          {emailError}{" "}
          {error?.code === "taken" && (
            <button type="button" className="quiet-button" onClick={signInInstead}>
              {t("auth.error.taken.button")}
            </button>
          )}
        </p>
      )}

      <label htmlFor="auth-password" className="field-label mt-4">
        {t("auth.password")}
      </label>
      <div className="password-field">
        <input
          ref={passwordRef}
          id="auth-password"
          name="password"
          type={isShown ? "text" : "password"}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={password}
          onChange={(event) => type({ password: event.target.value })}
          aria-invalid={!!passwordError}
          aria-describedby={passwordNotes.filter(Boolean).join(" ") || undefined}
          className="field"
        />
        <button
          type="button"
          aria-label={t(isShown ? "auth.hide.name" : "auth.show.name")}
          // The focus stays in the field, and the phone's keyboard stays up.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setShown(!isShown)}
        >
          {t(isShown ? "auth.hide" : "auth.show")}
        </button>
      </div>
      {mode === "signup" && (
        <p id="auth-password-rules" className="field-hint">
          {t("auth.rules")}
        </p>
      )}
      {passwordError && (
        <p id="auth-password-error" role="alert" className="field-error">
          {passwordError}
        </p>
      )}

      {error && !blamed && (
        <p ref={alertRef} role="alert" className="field-error form-error">
          {answer(error)}
        </p>
      )}
      <button type="submit" className="composer-button mt-5 w-full" aria-disabled={isBusy} aria-busy={isSending}>
        {t(`auth.${isSending ? "sending" : "submit"}.${mode}`)}
      </button>
    </form>
  );
}
