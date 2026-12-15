"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import IdeaMap from "../../../../components/insights/idea-map";
import InsightsList from "../../../../components/insights/insights-list";
import PrivateHeader from "../../../../components/layout/private-header";
import SummaryMetrics from "../../../../components/submissions/summary-metrics";
import TranscriptView from "../../../../components/submissions/transcript-view";
import ActionButtons from "../../../../components/ui/action-buttons";
import { VideoPlayer, type VideoPlayerHandle } from "../../../../components/ui/video-player";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../components/ui/tabs";
import { useVideo } from "../../../../lib/api/hooks";
import { formatSubmissionDate } from "../../../../lib/utils/date-formatter";
import { formatDuration } from "../../../../lib/utils";
import {
  downloadAsPDF,
  downloadFullReportPDF,
  copyToClipboard,
  copyFullReport,
  shareContent,
} from "../../../../lib/utils/export-utils";
import { useT, useI18n } from "../../../../lib/i18n";
import { Reveal } from "../../../../components/ui/reveal";
import { usePageTitle } from "../../../../hooks/use-page-title";

const parseTranscription = (transcription: string, duration: number): Array<{ time: string; text: string }> => {
  if (!transcription) return [];
  const sentences = transcription.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const timePerSentence = duration / sentences.length;
  return sentences.map((sentence, index) => {
    const sec = index * timePerSentence;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return {
      time: `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`,
      text: sentence.trim(),
    };
  });
};

export default function SubmissionDetailPage() {
  const t = useT();
  const { locale } = useI18n();
  const params = useParams();
  const videoId = params.id as string;
  const [tab, setTab] = useState("summary");

  const { data: video, isLoading, error } = useVideo(videoId);
  usePageTitle(video?.title || t("title.submission"));
  const isVideoCompleted = video?.status === "completed";
  const playerRef = useRef<VideoPlayerHandle>(null);
  const insightsTabRef = useRef<HTMLButtonElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);

  // On a narrow phone the tab strip scrolls inside itself: keep the active tab in view without moving the page.
  useEffect(() => {
    const list = tabListRef.current;
    const active = list?.querySelector<HTMLElement>('[data-state="active"]');
    if (!list || !active || list.scrollWidth <= list.clientWidth) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2, behavior: reduced ? "instant" : "smooth" });
  }, [tab]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--briefing-bg)]">
        <PrivateHeader />
        <main id="main" className="flex flex-col items-center justify-center py-32 gap-4">
          <h1 className="sr-only">{t("title.submission")}</h1>
          <div className="bars-loader"><i/><i/><i/><i/></div>
          <span className="br-eyebrow">{t("detail.loading")}</span>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--briefing-bg)]">
        <PrivateHeader />
        <main id="main" className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="sr-only">{t("title.submission")}</h1>
          <p className="text-[var(--led-failed)] text-sm mb-1">{t("detail.error")}</p>
          <p className="br-eyebrow">{t("common.tryAgain")}</p>
        </main>
      </div>
    );
  }

  if (!isLoading && !error && video && !isVideoCompleted) {
    return (
      <div className="min-h-screen bg-[var(--briefing-bg)]">
        <PrivateHeader />
        <main id="main" className="max-w-4xl mx-auto px-4 pt-14 pb-24">
          <Link href="/dashboard" className="br-eyebrow hover:text-[var(--ink-1)] transition-colors inline-block mb-8">
            {t("detail.back")}
          </Link>
          <div className="border border-[var(--rule)] rounded-[10px] p-8 max-w-md">
            <div className="br-eyebrow mb-3">{t("common.processingVideos")}</div>
            <h1 style={{ fontFamily: "var(--font-display-br, Georgia, serif)", fontSize: "1.5rem" }} className="text-[var(--ink-1)] mb-4">
              {t("detail.processing.title")}
            </h1>
            <div className="flex items-center gap-3 mb-6">
              <div className="bars-loader"><i/><i/><i/><i/></div>
              <span className={`led ${video.status}`}>{video.status}</span>
            </div>
            <p className="text-[var(--ink-2)] text-sm leading-relaxed mb-6">
              {t("detail.processing.sub")}
            </p>
            <Link href="/dashboard">
              <button className="br-eyebrow border border-[var(--ink-1)] dark:border-[var(--rule-strong)] px-4 py-2 rounded-[4px] hover:bg-[var(--ink-1)] hover:text-[var(--briefing-bg)]! transition-colors">
                {t("detail.processing.back")}
              </button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (!video) return null;

  const rawMetrics = video.summary?.metrics || [];
  const resolvedMetrics = rawMetrics.map((m: { label: string; value: string }) => {
    if (
      m.label.toLowerCase() === "duration" &&
      (m.value === "N/A" || !m.value) &&
      typeof video.duration === "number" &&
      video.duration > 0
    ) {
      return { ...m, value: formatDuration(video.duration) };
    }
    return m;
  });

  const transformedData = {
    ...video,
    summary:    { text: video.summary?.text || "", metrics: resolvedMetrics, topics: video.summary?.topics || [] },
    transcript: video.transcript || parseTranscription(video.transcription || "", video.duration || 0),
    insights:   { chips: video.insights?.chips || [], sections: video.insights?.sections || [] },
    mindMap:    video.mindMap,
  };

  const exportTitle = transformedData.title || t("detail.untitled");
  const titleWords = (transformedData.title || "").split(" ");
  const titleLead = titleWords.slice(0, -2).join(" ");
  const titleTail = titleWords.slice(-2).join(" ");

  const durationDisplay =
    typeof transformedData.duration === "number" && transformedData.duration > 0
      ? formatDuration(transformedData.duration)
      : transformedData.duration || "—";

  return (
    <div className="min-h-screen bg-[var(--briefing-bg)]" style={{ fontFamily: "var(--font-sans-br, system-ui, sans-serif)" }}>
      <PrivateHeader />
      <main id="main" className="max-w-4xl mx-auto px-4 pt-10 pb-24">
        <Link href="/dashboard" className="br-eyebrow hover:text-[var(--ink-1)] transition-colors inline-block mb-8">
          {t("detail.back")}
        </Link>

        {/* Title block */}
        <Reveal>
          <section className="pb-8 mb-8 border-b border-[var(--rule)]">
            <div className="flex items-center gap-3 mb-5">
              <span className="logo-bars lg"><i/><i/><i/></span>
              <span className="br-eyebrow">{t("detail.badge")}</span>
            </div>
            <h1
              style={{ fontFamily: "var(--font-display-br, Georgia, serif)", fontSize: "clamp(2rem, 4.5vw + 1rem, 4rem)", lineHeight: 1.05, letterSpacing: "-0.02em" }}
              className="text-[var(--ink-1)] max-w-[22ch] mb-6 [overflow-wrap:anywhere]"
            >
              {titleLead}{titleLead && " "}<span className="ital-bar">{titleTail}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-5">
              <span className="br-eyebrow">{transformedData.platform || "YouTube"}</span>
              <span aria-hidden="true" className="text-[var(--rule)]">·</span>
              <span className="br-eyebrow">{t("detail.runtime")} {durationDisplay}</span>
              <span aria-hidden="true" className="text-[var(--rule)]">·</span>
              <span className="br-eyebrow">
                {t("detail.submitted")}{" "}
                {transformedData.createdAt ? formatSubmissionDate(transformedData.createdAt, locale) : "—"}
              </span>
              <span aria-hidden="true" className="text-[var(--rule)]">·</span>
              <span className="led completed">{t("list.completed")}</span>
            </div>
            <ActionButtons
              downloadLabel={t("detail.downloadReport")}
              copyLabel={t("detail.copyAll")}
              showShare
              onDownload={() => downloadFullReportPDF(transformedData, exportTitle, locale)}
              onCopy={() => copyFullReport(transformedData, exportTitle, locale)}
              onShare={() => shareContent("summary", transformedData, exportTitle, locale)}
            />
          </section>
        </Reveal>

        {/* Video player — always visible below the title block */}
        {video?.videoUrl && (
          <div className="mb-10">
            <VideoPlayer key={video.id} ref={playerRef} url={video.videoUrl} title={video.title} />
          </div>
        )}

        {/* Tabs */}
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList ref={tabListRef} className="detail-tabs mb-8 h-auto w-full justify-start gap-0 rounded-none bg-transparent p-0">
            {(["summary", "map", "outline", "insights", "transcript"] as const).map((tabKey) => (
              <TabsTrigger
                key={tabKey}
                ref={tabKey === "insights" ? insightsTabRef : undefined}
                value={tabKey}
                className="detail-tab h-auto flex-none rounded-none"
              >
                {tabKey === "map" ? (
                  <>
                    <span className="detail-tab-short">{t("detail.tab.map")}</span>
                    <span className="detail-tab-long">{t("detail.tab.mapLong")}</span>
                  </>
                ) : (
                  t(`detail.tab.${tabKey}`)
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Summary */}
          <TabsContent value="summary">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-12">
              <article>
                <div className="flex justify-between items-center mb-5">
                  <h2 className="br-eyebrow"><span aria-hidden="true">§ </span>{t("detail.summary.section")}</h2>
                  <ActionButtons
                    showDownload={false}
                    showShare={false}
                    copyLabel={t("detail.copySummary")}
                    onCopy={() => copyToClipboard("summary", transformedData, exportTitle, locale)}
                  />
                </div>
                <div className="text-[var(--ink-1)] leading-[1.75] text-[15px] whitespace-pre-line max-w-[38rem]">
                  {transformedData.summary?.text || t("detail.summary.none")}
                </div>
              </article>
              <aside>
                {transformedData.summary.metrics.length > 0 && (
                  <>
                    <h3 className="br-eyebrow mb-4">{t("detail.metadata")}</h3>
                    <div className="border-t border-[var(--rule)]">
                      <SummaryMetrics metrics={transformedData.summary.metrics} />
                    </div>
                  </>
                )}
                {transformedData.summary?.topics?.length > 0 && (
                  <>
                    <h3 className="br-eyebrow mt-8 mb-3">{t("detail.topics")}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {transformedData.summary.topics.map((topic: string, i: number) => (
                        <span key={i} className="br-eyebrow border border-[var(--rule)] px-2 py-1 rounded-[4px]">{topic}</span>
                      ))}
                    </div>
                  </>
                )}
              </aside>
            </div>
          </TabsContent>

          {/* The mind map and its linear reading: the same parts, one tab each */}
          {(["map", "outline"] as const).map((view) => (
            <TabsContent key={view} value={view}>
              <IdeaMap
                view={view}
                data={transformedData.mindMap}
                title={transformedData.title || t("detail.untitled")}
                onSeek={(s) => playerRef.current?.seekTo(s)}
                onShowInsights={() => {
                  setTab("insights");
                  requestAnimationFrame(() => insightsTabRef.current?.focus());
                }}
              />
            </TabsContent>
          ))}

          {/* Transcript */}
          <TabsContent value="transcript">
            <div className="flex justify-between items-center mb-5">
              <h2 className="br-eyebrow">
                <span aria-hidden="true">§ </span>{t("detail.transcript.label")} <span aria-hidden="true">·</span> {transformedData.transcript?.length || 0} {t("detail.transcript.segments")}
              </h2>
              <ActionButtons
                showDownload={false}
                showShare={false}
                copyLabel={t("detail.copyTranscript")}
                onCopy={() => copyToClipboard("transcript", transformedData, exportTitle, locale)}
              />
            </div>
            <div className="max-h-[70vh] overflow-y-auto rounded-[6px] border border-[var(--rule)] p-5">
              <TranscriptView
                transcript={transformedData.transcript || []}
                onSeek={(s) => playerRef.current?.seekTo(s)}
              />
            </div>
          </TabsContent>

          {/* Insights */}
          <TabsContent value="insights">
            <h2 className="sr-only">{t("detail.tab.insights")}</h2>
            <div className="flex justify-end mb-6">
              <ActionButtons
                showDownload={false}
                showShare={false}
                copyLabel={t("detail.copyInsights")}
                onCopy={() => copyToClipboard("insights", transformedData, exportTitle, locale)}
              />
            </div>
            <InsightsList
              chips={transformedData.insights?.chips || []}
              sections={transformedData.insights?.sections || []}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
