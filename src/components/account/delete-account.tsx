"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "../../core/hooks";
import { logoutUser } from "../../core/slices/authSlice";
import { deleteAccount, type DeletionRefusal } from "../../lib/api/account";
import { useT } from "../../lib/i18n";
import { Sheet } from "../ui/sheet";

const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function DeleteAccount({ email }: { email: string }) {
  const t = useT();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [refusal, setRefusal] = useState<DeletionRefusal | null>(null);
  const [step, setStep] = useState<"asking" | "deleting" | "done">("asking");
  const openerRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (step === "done") doneRef.current?.focus();
  }, [step]);

  // Signing out earlier would take the person away before they read that it is done.
  const leave = () => {
    dispatch(logoutUser());
    router.push("/");
  };

  const onOpenChange = (open: boolean) => {
    if (step === "deleting") return;
    if (step === "done") return leave();
    setIsOpen(open);
    setTyped("");
    setRefusal(null);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (step !== "asking") return;
    if (!sameText(typed, email)) {
      setRefusal("mismatch");
      return fieldRef.current?.focus();
    }
    setRefusal(null);
    setStep("deleting");
    const refused = await deleteAccount(typed);
    setRefusal(refused);
    setStep(refused ? "asking" : "done");
  };

  return (
    <>
      <button ref={openerRef} type="button" className="outline-button danger" onClick={() => setIsOpen(true)}>
        {t("account.delete.open")}
      </button>

      <Sheet
        open={isOpen}
        onOpenChange={onOpenChange}
        title={t(step === "done" ? "account.delete.done" : "account.delete")}
        closeLabel={t("auth.close")}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          openerRef.current?.focus();
        }}
      >
        {step === "done" ? (
          <button ref={doneRef} type="button" className="outline-button mt-2" onClick={leave}>
            {t("common.home")}
          </button>
        ) : (
          <form noValidate onSubmit={onSubmit}>
            <p className="text-[15px] leading-relaxed text-[var(--ink-2)]">{t("account.delete.what")}</p>
            <label htmlFor="delete-confirm" className="field-label mt-5">
              {t("account.delete.confirm")} <strong className="break-all font-semibold">{email}</strong>
            </label>
            <input
              ref={fieldRef}
              id="delete-confirm"
              type="email"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value);
                setRefusal(null);
              }}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={refusal === "mismatch"}
              aria-describedby={refusal ? "delete-error" : undefined}
              className="field"
            />
            {refusal && (
              <p id="delete-error" role="alert" className="field-error">
                {t(`account.delete.${refusal}`)}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="submit" className="danger-button" aria-disabled={step === "deleting"} aria-busy={step === "deleting"}>
                {t(step === "deleting" ? "account.delete.busy" : "account.delete.button")}
              </button>
              <button type="button" className="quiet-button" aria-disabled={step === "deleting"} onClick={() => onOpenChange(false)}>
                {t("account.delete.cancel")}
              </button>
            </div>
          </form>
        )}
      </Sheet>
    </>
  );
}
