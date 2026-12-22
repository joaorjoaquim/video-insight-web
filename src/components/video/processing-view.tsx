"use client";
import { useEffect } from "react";
import { previewOf, useSettleVideo } from "../../lib/api/hooks";
import type { VideoStatusResponse } from "../../lib/api/videoInsightApi";
import { useT } from "../../lib/i18n";
import { cleanTitle } from "../../lib/utils/clean-title";
import type { Submission } from "../../types/submission";
import { STEPS, TROUBLE, useProgress } from "../submissions/use-progress";
import { VideoThumbnail } from "../submissions/video-thumbnail";

const POLL_MS = 2000;
const SHOW_FULL_BAR_MS = 600;

interface ProcessingViewProps {
  video: Submission;
  onFailed: (status: VideoStatusResponse) => void;
  onLost: () => void;
  /** The API says this video is not there, or not of this account. */
  onGone: () => void;
}

/** The whole page while the video is processed: what is done, what is happening and how far it is. */
export function ProcessingView({ video, onFailed, onLost, onGone }: ProcessingViewProps) {
  const t = useT();
  const settle = useSettleVideo();
  const id = Number(video.id);
  const { data, progress, step, hasEnded, isSlow, trouble } = useProgress(id, video.createdAt, POLL_MS);

  useEffect(() => {
    if (trouble === "gone") onGone();
    // Only the moment it is known matters: the callback is new on every render.
  }, [trouble]);

  useEffect(() => {
    if (!hasEnded || !data) return;
    const { status, title, thumbnail, duration, failureCode } = data;
    const timer = setTimeout(
      async () => {
        const isOpen = await settle(id, {
          status,
          duration,
          failureCode,
          ...(title && { title }),
          ...(thumbnail && { thumbnail }),
        });
        if (status === "failed") onFailed(data);
        else if (!isOpen) onLost();
      },
      status === "completed" ? SHOW_FULL_BAR_MS : 0
    );
    return () => clearTimeout(timer);
    // Only the moment it ends matters: the callbacks are new on every render.
  }, [hasEnded]);

  const title = cleanTitle(data?.title || video.title || previewOf(id)?.title) || t("video.untitled");
  const current = Object.keys(STEPS).indexOf(step);

  return (
    <section className="processing-view">
      <VideoThumbnail video={{ videoUrl: video.videoUrl ?? "" }} duration={data?.duration} className="w-full" />
      <div className="min-w-0">
        <h1 className="video-title">{title}</h1>
        <p className="processing-figure" aria-hidden="true">
          {progress}
          <span>%</span>
        </p>
        <div
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="processing-line"
        >
          <i style={{ transform: `scaleX(${progress / 100})`, transitionDuration: hasEnded ? "var(--d-fast)" : `${POLL_MS}ms` }} />
        </div>
        <ol className="processing-steps">
          {Object.entries(STEPS).map(([name, label], index) => (
            <li key={name} data-state={index < current ? "done" : index === current ? "now" : undefined}>
              {t(label)}
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[15px] leading-relaxed text-[var(--ink-2)]">
          {trouble ? t(TROUBLE[trouble]) : isSlow ? `${t("progress.slow")}. ${t("list.closeTab")}` : t("list.closeTab")}
        </p>
        <p role="status" className="sr-only">
          {trouble ? t(TROUBLE[trouble]) : t(STEPS[step])}
        </p>
      </div>
    </section>
  );
}
