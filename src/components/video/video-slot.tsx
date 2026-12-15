"use client";
import { useMemo, type RefObject } from "react";
import { useT } from "../../lib/i18n";
import { formatDuration } from "../../lib/utils/format-duration";
import { useCurrentIndex, type Playhead } from "../../lib/video/playhead";
import type { InsightSection } from "../../types/submission";
import { VideoPlayer, type VideoPlayerHandle } from "../ui/video-player";

interface VideoSlotProps {
  playerRef: RefObject<VideoPlayerHandle | null>;
  url: string;
  title: string;
  duration?: number;
  sections: InsightSection[];
  playhead: Playhead;
  isPlayerOn: boolean;
  onPlayerChange: (isOn: boolean) => void;
}

/** The player and what goes with it: the wide way to start it on a phone, and the part being played while it is on. */
export function VideoSlot({
  playerRef,
  url,
  title,
  duration,
  sections,
  playhead,
  isPlayerOn,
  onPlayerChange,
}: VideoSlotProps) {
  const t = useT();

  return (
    <div className="video-slot" data-sticks>
      <VideoPlayer
        ref={playerRef}
        url={url}
        title={title}
        onTime={playhead.set}
        onActiveChange={(isOn) => {
          onPlayerChange(isOn);
          if (!isOn) playhead.set(null);
        }}
      />
      {/* The picture beside it is the real button; this only widens it for a finger. */}
      <button type="button" tabIndex={-1} aria-hidden="true" className="watch" onClick={() => playerRef.current?.play()}>
        {t("video.watch")}
        {!!duration && <span>{formatDuration(duration)}</span>}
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
  );
}

function NowPlaying({ sections, playhead }: { sections: InsightSection[]; playhead: Playhead }) {
  const starts = useMemo(() => sections.map((section) => section.startSeconds), [sections]);
  const current = useCurrentIndex(playhead, starts);
  return <p className="truncate text-sm text-[var(--ink-2)]">{sections[current]?.title}</p>;
}
