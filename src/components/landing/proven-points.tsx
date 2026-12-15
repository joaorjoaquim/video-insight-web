"use client";
import { InsightsPanel } from "../video/insights-panel";
import { useExample } from "./example-provider";
import { usePlayer } from "./landing-player";

export function ProvenPoints() {
  const { analysis, video, times, lang } = useExample();
  const { seek, playhead } = usePlayer();

  return (
    <div lang={lang}>
      <InsightsPanel
        sections={analysis.points}
        onSeek={seek}
        playhead={playhead}
        times={times}
        openEvidence
        spokenLang={video.lang}
      />
    </div>
  );
}
