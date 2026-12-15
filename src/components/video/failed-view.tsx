"use client";
import { useRouter } from "next/navigation";
import { useT } from "../../lib/i18n";
import { cleanTitle } from "../../lib/utils/clean-title";
import type { Submission } from "../../types/submission";
import { failureOf } from "../submissions/failures";
import { useSubmission } from "../submissions/use-submission";

export function FailedView({ video }: { video: Submission }) {
  const t = useT();
  const router = useRouter();
  const { submit, isSending, error } = useSubmission();
  const { reason, canRetry } = failureOf(video.failureCode);

  const retry = async () => {
    const next = await submit(video.videoUrl ?? "", { title: video.title, thumbnail: video.thumbnail });
    if (next) router.replace(`/submissions/${next.id}`);
  };

  return (
    <section className="max-w-[52ch]">
      <h1 className="video-title">{cleanTitle(video.title) || t("video.untitled")}</h1>
      <p className="mt-5 text-[17px] leading-relaxed text-[var(--ink-2)]">
        <span className="text-[var(--led-failed)]">{t(reason)}</span> {t("failure.refunded")}
      </p>
      {canRetry && (
        <button type="button" className="outline-button mt-6" onClick={retry}>
          {isSending ? t("composer.sending") : t("failure.retry")}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-[var(--led-failed)]">
          {t(error)}
        </p>
      )}
    </section>
  );
}
