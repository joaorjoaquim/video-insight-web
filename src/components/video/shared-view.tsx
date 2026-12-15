"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useAppSelector } from "../../core/hooks";
import { useHeaderRule } from "../../hooks/use-header-rule";
import { useT } from "../../lib/i18n";
import { formatDuration } from "../../lib/utils/format-duration";
import { cleanTitle } from "../../lib/utils/clean-title";
import { youtubeUrl } from "../../lib/utils/youtube";
import { createPlayhead } from "../../lib/video/playhead";
import type { PublicSummary } from "../../types/shared";
import type { InsightSection, MindMap } from "../../types/submission";
import { Brand } from "../layout/brand";
import type { VideoPlayerHandle } from "../ui/video-player";
import { InsightsPanel } from "./insights-panel";
import { PartsList } from "./parts-list";
import { SummaryPanel } from "./summary-panel";
import { VideoSlot } from "./video-slot";

const loadMap = () => import("../insights/idea-map");
const IdeaMap = dynamic(loadMap, { loading: () => <div className="map-skeleton skeleton" /> });
const ReportForm = dynamic(() => import("./report-form"), { ssr: false });

interface SharedViewProps {
  id: string;
  shared: PublicSummary;
}

/**
 * A summary as anybody with its link sees it. Links that leave this page load the next one whole, because here the
 * session of whoever is passing by was never checked.
 */
export function SharedView({ id, shared }: SharedViewProps) {
  const t = useT();
  const { youtubeId, duration, channel, sections } = shared;
  const title = cleanTitle(shared.title) || t("video.untitled");
  const videoUrl = youtubeUrl(youtubeId);
  const summary = useMemo(() => ({ ...shared.summary, metrics: [] }), [shared.summary]);

  const [isPlayerOn, setIsPlayerOn] = useState(false);
  const [playhead] = useState(createPlayhead);
  const playerRef = useRef<VideoPlayerHandle>(null);
  const seek = useCallback((seconds: number) => playerRef.current?.seekTo(seconds), []);

  return (
    <>
      <Header />
      <main id="main" className="mx-auto max-w-7xl px-4 pb-16 pt-6 text-[var(--ink-1)] lg:pt-10">
        <div className="video-page" data-tab="summary" data-playing={isPlayerOn || undefined}>
          <header className="video-top">
            <h1 className="video-title">{title}</h1>
            <p className="credit">
              {channel.name && <Channel {...channel} />}
              <a href={videoUrl} target="_blank" rel="noopener noreferrer">
                {t("shared.youtube")}
              </a>
              {!!duration && <span className="max-lg:hidden">{formatDuration(duration)}</span>}
            </p>
          </header>

          <VideoSlot
            playerRef={playerRef}
            url={videoUrl}
            title={title}
            duration={duration}
            sections={sections}
            playhead={playhead}
            isPlayerOn={isPlayerOn}
            onPlayerChange={setIsPlayerOn}
          />
          <aside className="video-side">
            <PartsList sections={sections} playhead={playhead} onSeek={seek} />
          </aside>

          <div className="video-body">
            <SummaryPanel summary={summary} />
            <section className="shared-points" aria-labelledby="points-title">
              <h2 id="points-title" className="shared-heading">
                {t("shared.points")}
              </h2>
              <InsightsPanel sections={sections} onSeek={seek} />
            </section>
            <MapSection thesis={summary.thesis} title={title} sections={sections} onSeek={seek} />
            <Invitation />
            <Foot id={id} />
          </div>
        </div>
      </main>
    </>
  );
}

function Header() {
  const scrolled = useHeaderRule();
  return (
    <header data-sticks className="site-header" data-scrolled={scrolled || undefined}>
      <div className="mx-auto flex h-14 max-w-7xl items-center px-4">
        <a href="/" className="header-brand">
          <Brand />
        </a>
      </div>
    </header>
  );
}

function Channel({ name, url }: PublicSummary["channel"]) {
  const credit = useT()("shared.channel").replace("{channel}", () => name);
  if (!url) return <span>{credit}</span>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {credit}
    </a>
  );
}

interface MapSectionProps {
  thesis: string;
  title: string;
  sections: InsightSection[];
  onSeek: (seconds: number) => void;
}

/** The map is heavy and takes a screen of its own, so it only comes when asked for. */
function MapSection({ thesis, title, sections, onSeek }: MapSectionProps) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // The API builds its own map from the parts in this same way.
  const map = useMemo<MindMap>(
    () => ({
      root: thesis,
      branches: sections.map((section) => ({
        label: section.title,
        startSeconds: section.startSeconds,
        children: section.items.map(({ label = "", startSeconds }) => ({ label, startSeconds })),
      })),
    }),
    [thesis, sections]
  );

  useEffect(() => {
    if (isOpen) headingRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  return (
    <section className="shared-map" aria-labelledby="map-title">
      <h2 ref={headingRef} id="map-title" tabIndex={-1} className="shared-heading">
        {t("shared.map")}
      </h2>
      {isOpen ? (
        <IdeaMap
          view="map"
          data={map}
          title={title}
          onSeek={onSeek}
          onShowInsights={() => document.getElementById("points-title")?.scrollIntoView()}
        />
      ) : (
        <button
          type="button"
          className="outline-button"
          onPointerEnter={loadMap}
          onFocus={loadMap}
          onClick={() => setIsOpen(true)}
        >
          {t("shared.map.open")}
        </button>
      )}
    </section>
  );
}

function Invitation() {
  const t = useT();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  return (
    <section className="invitation" aria-labelledby="invitation-title">
      <div>
        <h2 id="invitation-title" className="shared-heading">
          {t("shared.invite.title")}
        </h2>
        <p>{t("shared.invite.text")}</p>
      </div>
      <a href={isAuthenticated ? "/dashboard" : "/"} className="composer-button">
        {t("shared.invite.button")}
      </a>
    </section>
  );
}

function Foot({ id }: { id: string }) {
  const t = useT();
  const [isReporting, setIsReporting] = useState(false);
  // Its code loads on its own; once asked for, it stays so that closing can animate and what was typed is kept.
  const [isWanted, setIsWanted] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);

  return (
    <footer className="shared-foot">
      <p>{t("shared.foot")}</p>
      <button
        ref={openerRef}
        type="button"
        className="quiet-button"
        aria-haspopup="dialog"
        onClick={() => {
          setIsWanted(true);
          setIsReporting(true);
        }}
      >
        {t("report.open")}
      </button>
      {isWanted && (
        <ReportForm
          shareId={id}
          open={isReporting}
          onOpenChange={setIsReporting}
          onClosed={() => openerRef.current?.focus()}
        />
      )}
    </footer>
  );
}
