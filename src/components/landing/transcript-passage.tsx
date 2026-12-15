"use client";
import { useMemo } from "react";
import { TranscriptPanel } from "../video/transcript-panel";
import { useExample } from "./example-provider";
import { usePlayer } from "./landing-player";

/** A piece of the transcript, with a paragraph that begins at the point that opens the page. */
export function TranscriptPassage() {
  const { passage, video, analysis } = useExample();
  const { seek, playhead } = usePlayer();
  const openingPoint = useMemo(
    () =>
      analysis.points
        .flatMap((section) => section.items)
        .filter((item) => item.startSeconds === video.openingSeconds)
        .map(({ label = "", startSeconds }) => ({ title: label, startSeconds, items: [] })),
    [analysis, video]
  );

  return (
    <TranscriptPanel
      lines={passage}
      parts={openingPoint}
      playhead={playhead}
      onSeek={seek}
      follow={false}
      spokenLang={video.lang}
    />
  );
}
