"use client";
import { useT } from "../../lib/i18n";
import { formatDuration } from "../../lib/utils/format-duration";
import { SeekButton } from "../video/seek-button";
import { useIsPlaying, usePlayer } from "./landing-player";

interface TimeProps {
  seconds: number;
}

/** A time anywhere in the text of the page. */
export function PlayTime({ seconds }: TimeProps) {
  return <SeekButton seconds={seconds} onSeek={usePlayer().seek} isCurrent={useIsPlaying(seconds)} />;
}

/** A time on the drawing of the map, as the live map shows it. */
export function MapTime({ seconds }: TimeProps) {
  const t = useT();
  const { seek } = usePlayer();
  const isPlaying = useIsPlaying(seconds);
  const time = formatDuration(seconds);

  return (
    <button
      type="button"
      className="map-time"
      aria-label={`${t("map.seek")} ${time}`}
      aria-current={isPlaying || undefined}
      onClick={() => seek(seconds)}
    >
      {time}
    </button>
  );
}
