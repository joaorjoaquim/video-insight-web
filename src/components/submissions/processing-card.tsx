"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { isInProgress, previewOf, useSettleVideo, useVideoStatus } from "../../lib/api/hooks";
import type { VideoSummary } from "../../lib/api/videoInsightApi";
import { useT } from "../../lib/i18n";
import type { TranslationKey } from "../../lib/i18n/locales/en";
import { VideoThumbnail } from "./video-thumbnail";

const LONG_WAIT_MS = 90_000;
const SHOW_FULL_BAR_MS = 600;

const STEPS: Record<string, TranslationKey> = {
  queued: "progress.queued",
  transcribing: "progress.transcribing",
  analyzing: "progress.analyzing",
};

interface ProcessingCardProps {
  video: VideoSummary;
  interval: number;
  onEnded: (video: VideoSummary) => void;
}

/** A video being processed, live: what is happening now and how much of it is done. */
export function ProcessingCard({ video, interval, onEnded }: ProcessingCardProps) {
  const t = useT();
  const settle = useSettleVideo();
  const { data, lostTouch } = useVideoStatus(video.id, true, interval);

  // Two polls may be answered out of order, and a bar that goes back reads as something gone wrong.
  const highest = useRef(0);
  highest.current = Math.max(highest.current, data?.progress ?? 0);
  const ended = data && !isInProgress(data.status);
  const progress = data?.status === "completed" ? 100 : highest.current;

  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    const age = Date.now() - new Date(video.createdAt).getTime();
    const timer = setTimeout(() => setIsSlow(true), Math.max(0, LONG_WAIT_MS - age));
    return () => clearTimeout(timer);
  }, [video.createdAt]);

  useEffect(() => {
    if (!ended) return;
    const { id, status, title, thumbnail, duration, failureCode } = data;
    const known = { status, duration, failureCode, ...(title && { title }), ...(thumbnail && { thumbnail }) };
    const timer = setTimeout(
      () => {
        settle(id, known);
        onEnded({ ...video, ...known });
      },
      status === "completed" ? SHOW_FULL_BAR_MS : 0
    );
    return () => clearTimeout(timer);
    // Only the moment it ends matters: the callbacks are new on every render.
  }, [ended]);

  const preview = previewOf(video.id);
  const title = data?.title || video.title || preview?.title || t("video.untitled");
  const step = t(STEPS[data?.step ?? ""] ?? (ended ? "progress.analyzing" : "progress.queued"));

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
          {lostTouch ? t("progress.lostTouch") : step}
          {isSlow && !lostTouch && <span className="block">{t("progress.slow")}</span>}
        </p>
      </div>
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
        <i style={{ transform: `scaleX(${progress / 100})`, transitionDuration: `${interval}ms` }} data-ended={ended} />
      </div>
      <p role="status" className="sr-only">
        {step}
      </p>
    </li>
  );
}
