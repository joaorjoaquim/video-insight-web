"use client";
import Link from "next/link";
import { previewOf, usePrefetchVideo } from "../../lib/api/hooks";
import type { VideoSummary } from "../../lib/api/videoInsightApi";
import { useI18n, useT } from "../../lib/i18n";
import type { TranslationKey } from "../../lib/i18n/locales/en";
import { formatSubmissionDate } from "../../lib/utils/date-formatter";
import { VideoThumbnail } from "./video-thumbnail";

const FAILURES: Record<string, { reason: TranslationKey; canRetry: boolean }> = {
  VIDEO_INACCESSIBLE: { reason: "failure.inaccessible", canRetry: false },
  VIDEO_TOO_LONG: { reason: "failure.tooLong", canRetry: false },
  DAILY_CAP_REACHED: { reason: "failure.dailyCap", canRetry: false },
  ALL_TRANSCRIPT_PROVIDERS_FAILED: { reason: "failure.noTranscript", canRetry: true },
  ANALYSIS_FAILED: { reason: "failure.analysis", canRetry: true },
  PROCESSING_TIMEOUT: { reason: "failure.timeout", canRetry: true },
};
const OTHER_FAILURE = { reason: "failure.other", canRetry: true } as const;

const TITLE = "line-clamp-3 text-[19px] leading-[1.2] tracking-[-0.01em] [overflow-wrap:anywhere] font-[family-name:var(--font-display-br)]";

interface CardProps {
  video: VideoSummary;
  isNew: boolean;
}

export function FinishedCard({ video, isNew }: CardProps) {
  const t = useT();
  const { locale } = useI18n();
  const prefetch = usePrefetchVideo();
  const warm = () => void prefetch(video.id);

  return (
    <li
      className="video-card"
      data-new={isNew || undefined}
      onPointerEnter={warm}
      onTouchStart={warm}
      onFocus={warm}
    >
      <VideoThumbnail video={video} duration={video.duration} />
      <div className="flex flex-1 flex-col px-1 pt-3">
        <h3 className={TITLE}>
          <Link href={`/submissions/${video.id}`} className="stretched-link">
            {video.title || previewOf(video.id)?.title || t("video.untitled")}
          </Link>
        </h3>
        <p className="mt-auto pt-2 text-[13px] text-[var(--ink-3)]">
          {formatSubmissionDate(video.createdAt, locale)}
        </p>
      </div>
    </li>
  );
}

export function FailedCard({ video, isNew, onRetry }: CardProps & { onRetry: (video: VideoSummary) => void }) {
  const t = useT();
  const { locale } = useI18n();
  const { reason, canRetry } = FAILURES[video.failureCode ?? ""] ?? OTHER_FAILURE;

  return (
    <li className="video-card video-card-failed" data-new={isNew || undefined}>
      <VideoThumbnail video={video} duration={video.duration} className="opacity-50 grayscale" />
      <div className="flex flex-1 flex-col px-1 pt-3">
        <h3 className={TITLE}>{video.title || previewOf(video.id)?.title || t("video.untitled")}</h3>
        <p className="mt-2 text-sm leading-snug text-[var(--ink-2)]">
          <span className="text-[var(--led-failed)]">{t(reason)}</span> {t("failure.refunded")}
        </p>
        <div className="mt-auto flex min-h-11 items-end justify-between pt-2">
          <span className="text-[13px] text-[var(--ink-3)]">{formatSubmissionDate(video.createdAt, locale)}</span>
          {canRetry && (
            <button type="button" className="quiet-button" onClick={() => onRetry(video)}>
              {t("failure.retry")}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
