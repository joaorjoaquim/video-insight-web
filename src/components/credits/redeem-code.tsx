"use client";
import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { useAppDispatch } from "../../core/hooks";
import { fetchProfile } from "../../core/slices/authSlice";
import { useRedeemPromoCode } from "../../lib/api/hooks";
import { useT } from "../../lib/i18n";
import type { TranslationKey } from "../../lib/i18n/locales/en";

const REFUSALS: Record<number, TranslationKey> = {
  400: "credits.code.invalid",
  409: "credits.code.used",
  429: "credits.code.tooMany",
};

export function RedeemCode() {
  const t = useT();
  const dispatch = useAppDispatch();
  const redeem = useRedeemPromoCode();
  const [code, setCode] = useState("");
  const [added, setAdded] = useState<number | null>(null);
  const [error, setError] = useState<TranslationKey | null>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!code.trim() || redeem.isPending) return;
    setError(null);
    setAdded(null);
    try {
      const { coinsAdded } = await redeem.mutateAsync(code.trim());
      setAdded(coinsAdded);
      setCode("");
      dispatch(fetchProfile());
    } catch (refusal) {
      const status = isAxiosError(refusal) ? refusal.response?.status : undefined;
      setError(REFUSALS[status ?? 0] ?? "credits.code.failed");
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <div className="flex gap-2">
        <label htmlFor="promo-code" className="sr-only">
          {t("credits.code.label")}
        </label>
        <input
          id="promo-code"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setError(null);
          }}
          placeholder={t("credits.code.label")}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby="promo-answer"
          className="field min-w-0 flex-1"
        />
        <button type="submit" className="outline-button shrink-0">
          {t("credits.code.button")}
        </button>
      </div>
      <div id="promo-answer" className="mt-2 text-sm">
        {error && (
          <p role="alert" className="text-[var(--led-failed)]">
            {t(error)}
          </p>
        )}
        <p role="status" className="text-[var(--led-completed)]">
          {added !== null && t("credits.code.added").replace("{n}", String(added))}
        </p>
      </div>
    </form>
  );
}
