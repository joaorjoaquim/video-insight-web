"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import PrivateHeader from "../../../../components/layout/private-header";
import { FailedView } from "../../../../components/video/failed-view";
import { FinishedView } from "../../../../components/video/finished-view";
import { ProcessingView } from "../../../../components/video/processing-view";
import { usePageTitle } from "../../../../hooks/use-page-title";
import { NoSessionError } from "../../../../lib/api/axios";
import { useVideo, VIDEO_ID } from "../../../../lib/api/hooks";
import { queryKeys, type VideosResponse, type VideoStatusResponse } from "../../../../lib/api/videoInsightApi";
import { useT } from "../../../../lib/i18n";
import { cleanTitle } from "../../../../lib/utils/clean-title";

export default function VideoPage() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const { data: video, error, refetch } = useVideo(id);
  const [failed, setFailed] = useState<VideoStatusResponse | null>(null);
  const [isLost, setIsLost] = useState(false);
  const [isGone, setIsGone] = useState(false);

  // The list already has the title of the video that was just opened.
  const listed = useQueryClient()
    .getQueryData<VideosResponse>(queryKeys.videos)
    ?.videos.find((other) => String(other.id) === id);
  const title = cleanTitle(video?.title || listed?.title);
  usePageTitle(title || t("title.submission"));

  const retry = () => {
    setIsLost(false);
    void refetch();
  };

  const content = () => {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (!VIDEO_ID.test(id) || status === 403 || status === 404 || isGone) {
      return <Message title={t("video.notFound")} text={t("video.notFound.text")} />;
    }
    if (isLost || (error && !video && !(error instanceof NoSessionError))) {
      return (
        <Message title={t("video.cantOpen")} text={t("video.cantOpen.text")}>
          <button type="button" className="outline-button mt-6" onClick={retry}>
            {t("common.retry")}
          </button>
        </Message>
      );
    }
    if (!video) return <Skeleton title={title} />;
    if (failed || video.status === "failed") return <FailedView video={{ ...video, ...failed }} />;
    if (video.status !== "completed") {
      return (
        <ProcessingView
          video={video}
          onFailed={setFailed}
          onLost={() => setIsLost(true)}
          onGone={() => setIsGone(true)}
        />
      );
    }
    return <FinishedView key={video.id} video={video} />;
  };

  return (
    <div className="min-h-screen bg-[var(--briefing-bg)]">
      <PrivateHeader />
      <main id="main" className="mx-auto max-w-7xl px-4 pb-24 pt-6 text-[var(--ink-1)]">
        <Link href="/dashboard" className="back-link">
          {t("video.back")}
        </Link>
        {content()}
      </main>
    </div>
  );
}

function Message({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <section role="alert" className="max-w-[52ch] pt-4">
      <h1 className="video-title">{title}</h1>
      <p className="mt-3 text-[17px] leading-relaxed text-[var(--ink-2)]">{text}</p>
      {children}
    </section>
  );
}

function Skeleton({ title }: { title: string }) {
  const t = useT();

  return (
    <div className="video-page" aria-busy="true">
      <header className="video-top">
        {title ? <h1 className="video-title">{title}</h1> : <h1 className="sr-only">{t("title.submission")}</h1>}
        <p role="status" className="sr-only">
          {t("common.loading")}
        </p>
        {!title && <div aria-hidden="true" className="skeleton h-9 w-3/4 rounded-lg bg-[var(--rule)]" />}
        <div aria-hidden="true" className="skeleton mt-3 h-4 w-40 rounded bg-[var(--rule-soft)]" />
      </header>
      <div aria-hidden="true" className="video-slot skeleton">
        <div className="player bg-[var(--rule)]!" />
      </div>
      <div aria-hidden="true" className="video-body skeleton">
        <div className="mb-8 h-11 border-b border-[var(--rule)]" />
        {["w-5/6", "w-2/3", "w-full", "w-full", "w-11/12", "w-4/5"].map((width, index) => (
          <div key={index} className={`${width} mb-4 h-5 max-w-[68ch] rounded bg-[var(--rule)]`} />
        ))}
      </div>
    </div>
  );
}
