"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useI18n, useT } from "../../lib/i18n";
import type { TranslationKey } from "../../lib/i18n/locales/en";
import { formatDuration } from "../../lib/utils";
import { cleanTitle } from "../../lib/utils/clean-title";
import { formatSubmissionDate } from "../../lib/utils/date-formatter";
import { prefersReducedMotion } from "../../lib/utils/reduced-motion";
import { createPlayhead, useCurrentIndex, type Playhead } from "../../lib/video/playhead";
import type { VideoTab } from "../../lib/video/to-markdown";
import { linesOf } from "../../lib/video/transcript";
import type { InsightSection, Submission } from "../../types/submission";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { VideoPlayer, type VideoPlayerHandle } from "../ui/video-player";
import { InsightsPanel } from "./insights-panel";
import { PartsList } from "./parts-list";
import { PrintSheet } from "./print-sheet";
import { ShareLink } from "./share-link";
import { SummaryPanel } from "./summary-panel";
import { TranscriptPanel } from "./transcript-panel";
import { VideoActions } from "./video-actions";

const loadMap = () => import("../insights/idea-map");
const IdeaMap = dynamic(loadMap, { loading: () => <div className="map-skeleton skeleton" /> });

const TABS: Array<{ value: VideoTab; label: TranslationKey; short?: TranslationKey }> = [
  { value: "summary", label: "video.tab.summary" },
  { value: "map", label: "video.tab.mapLong", short: "video.tab.map" },
  { value: "outline", label: "video.tab.outline" },
  { value: "insights", label: "video.tab.insights" },
  { value: "transcript", label: "video.tab.transcript" },
];

export function FinishedView({ video }: { video: Submission }) {
  const t = useT();
  const { locale } = useI18n();
  const sections = useMemo(() => video.insights?.sections ?? [], [video.insights]);
  const lines = useMemo(() => linesOf(video), [video]);
  const title = cleanTitle(video.title) || t("video.untitled");
  const duration = typeof video.duration === "number" && video.duration > 0 ? formatDuration(video.duration) : null;

  // A video left without an analysis still has its transcript: the page opens on what there is.
  const [tab, setTab] = useState<VideoTab>(video.summary?.text ? "summary" : "transcript");
  const [isPlayerOn, setIsPlayerOn] = useState(false);
  // A tab fades in only once the person has pressed one: the first is there when the page arrives.
  const [hasMoved, setHasMoved] = useState(false);
  const [playhead] = useState(createPlayhead);
  const playerRef = useRef<VideoPlayerHandle>(null);
  const insightsTabRef = useRef<HTMLButtonElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);

  const seek = useRef((seconds: number) => playerRef.current?.seekTo(seconds)).current;

  // On a narrow phone the tab strip scrolls inside itself: keep the active tab in view without moving the page.
  useEffect(() => {
    const list = tabListRef.current;
    const active = list?.querySelector<HTMLElement>('[data-state="active"]');
    if (!list || !active || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  }, [tab]);

  return (
    <div className="video-page" data-tab={tab} data-playing={isPlayerOn || undefined} data-moved={hasMoved || undefined}>
      <header className="video-top">
        <h1 className="video-title">{title}</h1>
        <p className="mt-2 text-sm text-[var(--ink-3)]">
          {[duration, formatSubmissionDate(video.createdAt, locale)].filter(Boolean).join(" · ")}
        </p>
      </header>

      <div className="video-slot" data-sticks>
        <VideoPlayer
          ref={playerRef}
          url={video.videoUrl ?? ""}
          title={title}
          onTime={playhead.set}
          onActiveChange={(isActive) => {
            setIsPlayerOn(isActive);
            if (!isActive) playhead.set(null);
          }}
        />
        {/* The picture beside it is the real button; this only widens it for a finger. */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className="watch"
          onClick={() => playerRef.current?.play()}
        >
          {t("video.watch")}
          {duration && <span>{duration}</span>}
        </button>
        {isPlayerOn && (
          <div className="player-bar">
            <NowPlaying sections={sections} playhead={playhead} />
            <button type="button" className="quiet-button" onClick={() => playerRef.current?.close()}>
              {t("video.close")}
            </button>
          </div>
        )}
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as VideoTab);
          setHasMoved(true);
        }}
        className="video-body gap-0"
      >
        <TabsList
          ref={tabListRef}
          className="detail-tabs mb-7 h-auto w-full justify-start gap-0 rounded-none bg-transparent p-0"
        >
          {TABS.map(({ value, label, short }) => (
            <TabsTrigger
              key={value}
              ref={value === "insights" ? insightsTabRef : undefined}
              value={value}
              className="detail-tab h-auto flex-none rounded-none"
              {...((value === "map" || value === "outline") && { onPointerEnter: loadMap, onFocus: loadMap })}
            >
              {short ? (
                <>
                  <span className="detail-tab-short">{t(short)}</span>
                  <span className="detail-tab-long">{t(label)}</span>
                </>
              ) : (
                t(label)
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="summary">
          <SummaryPanel summary={video.summary} />
        </TabsContent>
        {(["map", "outline"] as const).map((view) => (
          <TabsContent key={view} value={view}>
            <IdeaMap
              view={view}
              data={video.mindMap}
              title={title}
              onSeek={seek}
              onShowInsights={() => {
                setTab("insights");
                requestAnimationFrame(() => insightsTabRef.current?.focus());
              }}
            />
          </TabsContent>
        ))}
        <TabsContent value="insights">
          <InsightsPanel sections={sections} onSeek={seek} />
        </TabsContent>
        <TabsContent value="transcript">
          <TranscriptPanel lines={lines} parts={sections} playhead={playhead} onSeek={seek} />
        </TabsContent>
      </Tabs>

      <aside className="video-side">
        <PartsList sections={sections} playhead={playhead} onSeek={seek} />
        {(video.analysisVersion ?? 0) >= 2 && <ShareLink video={video} />}
        <VideoActions video={video} tab={tab} />
      </aside>
      <PrintSheet video={video} />
    </div>
  );
}

/** The part being played, for when the list of parts is not on screen. */
function NowPlaying({ sections, playhead }: { sections: InsightSection[]; playhead: Playhead }) {
  const starts = useMemo(() => sections.map((section) => section.startSeconds), [sections]);
  const current = useCurrentIndex(playhead, starts);
  return <p className="truncate text-sm text-[var(--ink-2)]">{sections[current]?.title}</p>;
}
