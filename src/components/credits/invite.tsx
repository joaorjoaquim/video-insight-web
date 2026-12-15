"use client";
import { useEffect, useState } from "react";
import { useReferralInfo } from "../../lib/api/hooks";
import { useT } from "../../lib/i18n";

export function Invite() {
  const t = useT();
  const { data, error } = useReferralInfo();
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 2500);
    return () => clearTimeout(timer);
  }, [result]);

  const send = async () => {
    if (!data) return;
    const isPhone = window.matchMedia("(pointer: coarse)").matches;
    if (isPhone && navigator.share) {
      // Closing the phone's own sheet is a change of mind, not a failure.
      await navigator.share({ title: "SummaryVideos", url: data.referralUrl }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(data.referralUrl);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  };

  if (error) return <p className="text-sm text-[var(--ink-3)]">{t("credits.invite.error")}</p>;

  const count = data?.referralsCount ?? 0;
  return (
    <>
      <button type="button" className="outline-button" aria-disabled={!data} onClick={send}>
        {result === "copied" ? t("video.copied") : result === "failed" ? t("video.copyFailed") : t("credits.invite.button")}
      </button>
      <p role="status" className="sr-only">
        {result && t(result === "copied" ? "video.copied" : "video.copyFailed")}
      </p>
      {count > 0 && (
        <p className="mt-3 text-sm text-[var(--ink-3)]">
          {t(count === 1 ? "credits.invite.one" : "credits.invite.many").replace("{n}", String(count))}
        </p>
      )}
    </>
  );
}
