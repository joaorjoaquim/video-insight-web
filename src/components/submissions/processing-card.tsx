"use client";
import { useEffect } from "react";
import Link from "next/link";
import { previewOf, useSettleVideo } from "../../lib/api/hooks";
import type { VideoSummary } from "../../lib/api/videoInsightApi";
import { useT } from "../../lib/i18n";
import { cleanTitle } from "../../lib/utils/clean-title";
import { STEPS, TROUBLE, useProgress } from "./use-progress";
import { VideoThumbnail } from "./video-thumbnail";

const SHOW_FULL_BAR_MS = 600;

interface ProcessingCardProps {
  video: VideoSummary;
  interval: number;
  onEnded: (video: VideoSummary) => void;
}

/** A video being processed, live: what is happening now and how much of it is done. */
export function ProcessingCard({ video, interval, onEnded }: ProcessingCardProps) {
  const t = useT();
  const settle = useSettleVideo();
  const { data, progress, step, hasEnded, isSlow, trouble } = useProgress(video.id, video.createdAt, interval);

  useEffect(() => {
    if (!hasEnded || !data) return;
    const { id, status, title, thumbnail, duration, failureCode } = data;
    const known = { status, duration, failureCode, ...(title && { title }), ...(thumbnail && { thumbnail }) };
    const timer = setTimeout(
      () => {
        void settle(id, known);
        onEnded({ ...video, ...known });
      },
      status === "completed" ? SHOW_FULL_BAR_MS : 0
    );
    return () => clearTimeout(timer);
    // Only the moment it ends matters: the callbacks are new on every render.
  }, [hasEnded]);

  const title = cleanTitle(data?.title || video.title || previewOf(video.id)?.title) || t("video.untitled");
  const happening = trouble ? t(TROUBLE[trouble]) : t(STEPS[step]);

  return (
    <li className="processing-card">
      <VideoThumbnail video={video} duration={data?.duration} className="w-20 shrink-0 self-center sm:w-36" />
      <div className="min-w-0 flex-1 self-center">
        <h3 className="line-clamp-2 text-[17px] leading-snug [overflow-wrap:anywhere] font-[family-name:var(--font-display-br)]">
          <Link href={`/submissions/${video.id}`} className="stretched-link">
            {title}
          </Link>
        </h3>
        <p className="mt-1 text-[13px] text-[var(--ink-3)]">
          {happening}
          {isSlow && !trouble && <span className="block">{t("progress.slow")}</span>}
        </p>
      </div>
      {trouble !== "gone" && (
        <>
          <span className="processing-percent" aria-hidden="true">
            {progress}
            <span className="text-[0.55em]">%</span>
          </span>
          <div
            role="progressbar"
            aria-label={title}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="processing-bar"
          >
            <i style={{ transform: `scaleX(${progress / 100})`, transitionDuration: hasEnded ? "var(--d-fast)" : `${interval}ms` }} />
          </div>
        </>
      )}
      <p role="status" className="sr-only">
        {happening}
      </p>
    </li>
  );
}
